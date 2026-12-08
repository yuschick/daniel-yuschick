import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { PAGE_WIDTHS } from '../../_shared/scripts/page-spec.js';
import { project } from '../../_shared/scripts/project.js';
import { parseSpec } from '../../_shared/scripts/spec.js';
import { componentPaths } from '../../_shared/scripts/verification.js';
import { captureTiles, loadChromium, visualDirectory } from './tiles.js';

/*
 ** Saves one of the page spec's Figma frames, from the short-lived URL that
 ** Figma's `get_screenshot` returns, and cuts it into tiles at the frame's own
 ** width, the same way capture-page.js cuts the built page. The reviewer can
 ** only read files, so this is how it sees the design. It writes only into the
 ** build's cache, and only a PNG.
 */

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const MAX_BYTES = 64 * 1024 * 1024;

const { values } = parseArgs({
  options: {
    page: { type: 'string' },
    frame: { type: 'string' },
    url: { type: 'string' },
  },
});
const target = PAGE_WIDTHS.find(({ frame }) => frame === values.frame);
if (!values.page || !target || !values.url) {
  throw new Error(
    `Usage: save-frame.js --page <name> --frame <${PAGE_WIDTHS.map(({ frame }) => frame).join('|')}> --url <get_screenshot URL>`,
  );
}
if (new URL(values.url).protocol !== 'https:') {
  throw new Error('The screenshot URL must be https.');
}

const paths = componentPaths(values.page);
if (paths.kind !== 'page') {
  throw new Error(`${values.page} has no page spec in ${project.pages.specs}.`);
}
const { meta } = parseSpec(readFileSync(resolve(paths.spec), 'utf8'));
const node = meta[`figmaNodes.${target.frame}`];

const response = await fetch(values.url);
if (!response.ok) {
  throw new Error(
    `The screenshot URL answered ${response.status}. Its links are short-lived: call get_screenshot again.`,
  );
}
const image = Buffer.from(await response.arrayBuffer());
if (image.length > MAX_BYTES || !image.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error('The URL did not return a PNG under 64 MB.');
}

const directory = visualDirectory(values.page);
const chromium = loadChromium();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: target.width, height: 900 },
    deviceScaleFactor: 1,
  });
  // Shown at the frame's width, whatever scale Figma rendered it at.
  await page.setContent(
    `<style>html,body{margin:0}img{display:block;inline-size:100%}</style><img alt="" src="data:image/png;base64,${image.toString('base64')}">`,
  );
  await page.locator('img').evaluate((element) => element.decode());
  const tiles = await captureTiles(page, {
    directory,
    prefix: `figma-${target.width}`,
  });

  const recordPath = resolve(directory, 'figma.json');
  const record = existsSync(recordPath)
    ? JSON.parse(readFileSync(recordPath, 'utf8'))
    : {};
  record[target.width] = { frame: target.frame, node, tiles };
  writeFileSync(recordPath, JSON.stringify(record, null, 2));
  console.log(
    `${target.frame} (${node}) at ${target.width}: ${tiles.length} tiles, ${tiles[0]} …`,
  );
} finally {
  await browser.close();
}
