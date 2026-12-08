import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

import { componentPaths } from '../../_shared/scripts/verification.js';

/*
 ** A whole page is too tall to read as one image: shrunk to fit, its detail is
 ** lost. So the built page and its Figma frame are both cut into tiles of the
 ** same CSS size, which a reviewer compares in order.
 */

/** Tall enough to hold a section, short enough to keep its detail. */
export const TILE_HEIGHT = 1200;

/** Where a page build keeps its screenshots. */
export const visualDirectory = (page) => `${componentPaths(page).cache}/visual`;

/** Playwright belongs to the Storybook package, so it's resolved from there. */
export function loadChromium() {
  const require = createRequire(resolve('packages/storybook/package.json'));
  return require('playwright').chromium;
}

/**
 * Removes earlier tiles with this prefix, so a shorter capture can't leave
 * stale ones behind.
 *
 * @param {string} directory
 * @param {string} prefix Such as `page-1440`
 */
export function clearTiles(directory, prefix) {
  mkdirSync(resolve(directory), { recursive: true });
  for (const file of readdirSync(resolve(directory))) {
    if (file.startsWith(`${prefix}-`) && file.endsWith('.png')) {
      rmSync(resolve(directory, file));
    }
  }
}

/**
 * Cuts the whole of a Playwright page into tiles of `TILE_HEIGHT` CSS pixels.
 *
 * @param {import('playwright').Page} page
 * @param {{ directory: string, prefix: string }} options
 * @returns {Promise<string[]>} The tiles, relative to the repo root, top first.
 */
export async function captureTiles(page, { directory, prefix }) {
  clearTiles(directory, prefix);
  const { width, height } = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.scrollHeight,
  }));
  const tiles = [];
  for (let top = 0, index = 1; top < height; top += TILE_HEIGHT, index += 1) {
    const file = join(directory, `${prefix}-${index}.png`);
    await page.screenshot({
      path: resolve(file),
      fullPage: true,
      clip: {
        x: 0,
        y: top,
        width,
        height: Math.min(TILE_HEIGHT, height - top),
      },
    });
    tiles.push(file);
  }
  return tiles;
}
