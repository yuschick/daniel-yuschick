import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/*
 ** What the site ships, as a fingerprint per page and per asset, so a fix can
 ** prove it changed nothing anyone sees. Every page is prerendered, so the
 ** build holds each page's HTML and React payload. Names and IDs that change
 ** on every build (the build ID, hashed file names) are masked, so two builds
 ** of the same code match, and a difference is a real one.
 */

const PAGE_FILE = /\.(html|rsc)$/;
const ASSET_FILE = /\.(css|js)$/;
// What every build shares in `.next/static`; any other folder is one build's ID
const SHARED_STATIC = new Set(['chunks', 'css', 'media']);
// A hashed segment of a file name: 8 or more characters, at least one a digit
const HASHED =
  /(?<![A-Za-z0-9])(?=[A-Za-z0-9_~-]*\d)[A-Za-z0-9_~-]{8,}(?=\.(?:js|css|woff2?|png|jpe?g|svg|avif|webp)\b)/g;

function walk(folder) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

/**
 * Masks what changes on every build.
 *
 * @param {string} text
 * @param {string} buildId
 */
export function normalize(text, buildId) {
  let result = buildId ? text.replaceAll(buildId, '[build]') : text;
  result = result.replace(HASHED, '[hash]');
  return result;
}

const fingerprint = (text) =>
  createHash('sha256').update(text).digest('hex').slice(0, 16);

/**
 * Every prerendered page and every client asset of a Next build.
 *
 * @param {string} buildFolder The app's `.next` folder.
 * @returns {{ pages: Record<string, string>, assets: Record<string, number> }} `pages` maps a page file to its fingerprint; `assets` counts asset fingerprints, since their names are hashed.
 */
export function readSite(buildFolder) {
  const buildId = readFileSync(
    path.join(buildFolder, 'BUILD_ID'),
    'utf8',
  ).trim();
  const appFolder = path.join(buildFolder, 'server', 'app');
  const pages = {};
  for (const file of walk(appFolder).filter((name) => PAGE_FILE.test(name))) {
    const key = path.relative(appFolder, file).replaceAll(buildId, '[build]');
    pages[key] = fingerprint(normalize(readFileSync(file, 'utf8'), buildId));
  }
  const assets = {};
  // Next leaves earlier builds' ID folders behind: only this build's counts
  const staticFolder = path.join(buildFolder, 'static');
  const current = (file) => {
    const [top] = path.relative(staticFolder, file).split(path.sep);
    return SHARED_STATIC.has(top) || top === buildId;
  };
  for (const file of walk(staticFolder).filter(
    (name) => ASSET_FILE.test(name) && current(name),
  )) {
    const key = `${path.extname(file).slice(1)}:${fingerprint(normalize(readFileSync(file, 'utf8'), buildId))}`;
    assets[key] = (assets[key] ?? 0) + 1;
  }
  return { pages, assets };
}

/**
 * What differs between two sites. Empty lists mean nothing anyone sees changed.
 *
 * @param {ReturnType<typeof readSite>} before
 * @param {ReturnType<typeof readSite>} after
 */
export function compareSites(before, after) {
  const names = new Set([
    ...Object.keys(before.pages),
    ...Object.keys(after.pages),
  ]);
  const pages = [...names]
    .filter((name) => before.pages[name] !== after.pages[name])
    .sort()
    .map((name) => ({
      page: name,
      change: !before.pages[name]
        ? 'added'
        : !after.pages[name]
          ? 'removed'
          : 'changed',
    }));
  const kinds = new Set([
    ...Object.keys(before.assets),
    ...Object.keys(after.assets),
  ]);
  const assets = { css: 0, js: 0 };
  for (const key of kinds) {
    const difference = Math.abs(
      (before.assets[key] ?? 0) - (after.assets[key] ?? 0),
    );
    assets[key.split(':')[0]] += difference;
  }
  return {
    isUnchanged: pages.length === 0 && assets.css === 0 && assets.js === 0,
    pages,
    assets,
  };
}
