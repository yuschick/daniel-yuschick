import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { PAGE_WIDTHS } from '../../_shared/scripts/page-spec.js';
import { project } from '../../_shared/scripts/project.js';
import { parseSpec } from '../../_shared/scripts/spec.js';
import {
  componentPaths,
  treeHash,
} from '../../_shared/scripts/verification.js';
import { captureTiles, loadChromium, visualDirectory } from './tiles.js';

/*
 ** Screenshots the built page at each width its spec is reviewed at, from the
 ** production build the gates just made, so the review sees what ships. Motion
 ** is reduced, so an animation can't land a different frame each time.
 */

const SERVER_TIMEOUT_MS = 60_000;
const VIEWPORT_HEIGHT = 900;

const { values } = parseArgs({ options: { page: { type: 'string' } } });
if (!values.page) throw new Error('Usage: capture-page.js --page <name>');

const paths = componentPaths(values.page);
if (paths.kind !== 'page') {
  throw new Error(`${values.page} has no page spec in ${project.pages.specs}.`);
}
const { meta } = parseSpec(readFileSync(resolve(paths.spec), 'utf8'));
if (!meta.route?.startsWith('/')) {
  throw new Error('The page spec has no `route` in its front matter.');
}
const gatesPath = resolve(paths.cache, 'gates.json');
const gates = existsSync(gatesPath)
  ? JSON.parse(readFileSync(gatesPath, 'utf8'))
  : null;
const hash = treeHash();
if (!gates?.passed || gates.treeHash !== hash) {
  throw new Error(
    'Run the gates first: the page is captured from the build they made, so they must pass on this exact code.',
  );
}

/** @returns {Promise<number>} */
const findFreePort = () =>
  new Promise((found, failed) => {
    const probe = createServer();
    probe.once('error', failed);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      probe.close(() => {
        found(typeof address === 'object' && address ? address.port : 0);
      });
    });
  });

async function waitForServer(url) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((wait) => {
      setTimeout(wait, 500);
    });
  }
  throw new Error(`The app didn't answer at ${url} within 60 seconds.`);
}

const port = await findFreePort();
const origin = `http://127.0.0.1:${port}`;
const server = spawn(
  resolve(project.pages.app, 'node_modules/.bin/next'),
  ['start', '--port', String(port), '--hostname', '127.0.0.1'],
  { cwd: resolve(project.pages.app), stdio: 'ignore' },
);

const chromium = loadChromium();
const browser = await chromium.launch();
try {
  await waitForServer(`${origin}${meta.route}`);
  const directory = visualDirectory(values.page);
  const tiles = {};
  for (const { width } of PAGE_WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: VIEWPORT_HEIGHT },
      deviceScaleFactor: 1,
      // The frames are drawn in one theme, so the page is captured in it
      colorScheme: project.pages.colorScheme,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto(`${origin}${meta.route}`, { waitUntil: 'load' });
    // Lazy images load only near the viewport, so scroll through once first.
    await page.evaluate(async (step) => {
      for (let top = 0; top < document.body.scrollHeight; top += step) {
        window.scrollTo(0, top);
        await new Promise((wait) => {
          requestAnimationFrame(() => wait(undefined));
        });
      }
      window.scrollTo(0, 0);
      await document.fonts.ready;
    }, VIEWPORT_HEIGHT);
    // Next keeps prefetching, so the network never idles: wait for the images.
    await page.waitForFunction(() =>
      [...document.images].every((image) => image.complete),
    );
    tiles[width] = await captureTiles(page, {
      directory,
      prefix: `page-${width}`,
    });
    await context.close();
  }
  writeFileSync(
    resolve(directory, 'page.json'),
    JSON.stringify({ treeHash: hash, route: meta.route, tiles }, null, 2),
  );
  for (const [width, files] of Object.entries(tiles)) {
    console.log(`${width}: ${files.length} tiles, ${files[0]} …`);
  }
} finally {
  await browser.close();
  server.kill();
}
