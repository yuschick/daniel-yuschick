import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { fnv1a } from './hash.js';

/**
 * Bump when the converter's output changes for the same Figma input, so the
 * next sync re-exports every collection instead of reusing stale files.
 */
export const FORMAT_VERSION = 1;

export const NOTHING_CHANGED = 'No collections changed since the last sync.';

export const IN_SYNC =
  'IN SYNC: no collection changed since the last /sync-tokens.';

/**
 * @typedef {import('./figma-to-dtcg.js').ExportPayload} ExportPayload
 * @typedef {{ id: string, name: string, modes: string[], total: number, fingerprint: string }} ListedCollection
 * @typedef {{ name: string, fingerprint: string, files: string[] }} SyncedCollection
 * @typedef {{ formatVersion: number, collections: Record<string, SyncedCollection> }} SyncState
 */

/**
 * Hashes a whole collection, variables sorted by ID so reordering them in
 * Figma doesn't count as a change. The Figma export script
 * (`.claude/skills/sync-tokens/scripts/export-variables.js`) contains an
 * identical copy; the converter compares the two for every exported
 * collection, so a difference stops the sync rather than passing silently.
 *
 * @param {{ payload: Pick<ExportPayload, 'collection' | 'total' | 'variables'> }} options
 * @returns {string}
 */
export function fingerprintCollection({ payload }) {
  const { collection, total, variables } = payload;
  const sorted = [...variables].sort((first, second) =>
    first.id < second.id ? -1 : first.id > second.id ? 1 : 0,
  );

  return fnv1a(JSON.stringify({ collection, total, variables: sorted }));
}

/**
 * Splits Figma's collections into those that must be exported and those whose
 * committed token files can be reused.
 *
 * @param {{ listed: ListedCollection[], state: SyncState | undefined }} options
 * @returns {{ changed: ListedCollection[], unchanged: ListedCollection[] }}
 */
export function planSync({ listed, state }) {
  const isCurrent = state?.formatVersion === FORMAT_VERSION;
  const changed = [];
  const unchanged = [];

  for (const collection of listed) {
    const synced = isCurrent ? state.collections[collection.id] : undefined;

    if (synced?.fingerprint === collection.fingerprint) {
      unchanged.push(collection);
    } else {
      changed.push(collection);
    }
  }

  return { changed, unchanged };
}

/**
 * Compares Figma's collections with the last sync, for skills that need the
 * tokens current before they start. Fingerprints are hashed from Figma's data
 * alone, so a format version bump isn't drift: it changes what the converter
 * writes, not what Figma holds.
 *
 * @param {{ listed: ListedCollection[], state: SyncState | undefined }} options
 * @returns {{ changed: string[], added: string[], removed: string[] }} Collection names
 */
export function findDrift({ listed, state }) {
  const synced = state?.collections ?? {};
  const listedIds = new Set(listed.map(({ id }) => id));

  return {
    changed: listed
      .filter(
        ({ id, fingerprint }) =>
          synced[id] && synced[id].fingerprint !== fingerprint,
      )
      .map(({ name }) => name),
    added: listed.filter(({ id }) => !synced[id]).map(({ name }) => name),
    removed: Object.entries(synced)
      .filter(([id]) => !listedIds.has(id))
      .map(([, { name }]) => name),
  };
}

/**
 * The drift check's report, never an error: the skill decides. Only a synced
 * collection that changed or was removed is drift. A collection that was never
 * synced is noted, not flagged, because /sync-tokens lets the approver skip
 * one, and a skipped collection (a talk's demo variables) never ships.
 *
 * @param {ReturnType<typeof findDrift>} drift
 * @returns {string}
 */
export function describeDrift({ changed, added, removed }) {
  const lines =
    changed.length + removed.length === 0
      ? [IN_SYNC]
      : [
          'DRIFT: Figma has changed since the last /sync-tokens.',
          ...changed.map((name) => `- ${name}: changed`),
          ...removed.map((name) => `- ${name}: removed from Figma`),
        ];
  if (added.length > 0) {
    lines.push(`Never synced, so not checked: ${added.join(', ')}`);
  }
  return lines.join('\n');
}

/**
 * Leaves out the collections the approver excluded from this sync, matched by
 * name or ID. Only a collection that has never been synced can be skipped:
 * skipping a synced one would delete its committed token files. Nothing is
 * recorded, so a skipped collection is new again on the next sync.
 *
 * @param {{ listed: ListedCollection[], state: SyncState | undefined, skip: string[] }} options
 * @returns {ListedCollection[]} The collections that stay in this sync
 */
export function skipCollections({ listed, state, skip }) {
  const unmatched = new Set(skip);
  const kept = listed.filter(({ id, name }) => {
    if (!unmatched.has(id) && !unmatched.has(name)) {
      return true;
    }
    if (state?.collections[id]) {
      throw new Error(
        `${name}: already synced, so it can't be skipped. Only a collection that has never been synced can be left out.`,
      );
    }
    unmatched.delete(id);
    unmatched.delete(name);
    return false;
  });

  if (unmatched.size > 0) {
    throw new Error(
      `Not in the collection listing, so it can't be skipped: ${[...unmatched].join(', ')}.`,
    );
  }
  return kept;
}

/**
 * @param {{ total: number, limit: number }} options
 * @returns {number[]} The offset of each slice needed to export a collection
 */
export function sliceOffsets({ total, limit }) {
  return Array.from(
    { length: Math.max(1, Math.ceil(total / limit)) },
    (_unused, index) => index * limit,
  );
}

/**
 * Reads the record of the last sync, or `undefined` before the first one.
 *
 * @param {{ path: string }} options
 * @returns {Promise<SyncState | undefined>}
 */
export async function readState({ path }) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
}

/**
 * Reads the collection listing saved from Figma and verifies its hash. A path
 * of `-` reads it from stdin, so a skill whose hooks guard its writes can
 * check for drift without saving a file.
 *
 * @param {{ path: string, readStdin?: () => Promise<string> }} options
 * @returns {Promise<ListedCollection[]>}
 */
export async function readListing({ path, readStdin = readAllStdin }) {
  const text = path === '-' ? await readStdin() : await readFile(path, 'utf8');
  /** @type {{ hash: string, payload: { collections: ListedCollection[] } }} */
  const listing = JSON.parse(text);
  const actual = fnv1a(JSON.stringify(listing.payload));

  if (actual !== listing.hash) {
    throw new Error(
      `${path}: listing was altered after leaving Figma (hash ${listing.hash}, file hashes to ${actual}). List the collections again.`,
    );
  }
  return listing.payload.collections;
}

async function readAllStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  const { values } = parseArgs({
    options: {
      collections: { type: 'string' },
      state: { type: 'string', default: 'packages/tokens/figma-sync.json' },
      limit: { type: 'string', default: '60' },
      skip: { type: 'string', multiple: true, default: [] },
      check: { type: 'boolean', default: false },
    },
  });

  if (!values.collections) {
    throw new Error(
      'Usage: node sync-plan.js --collections <listing.json | -> [--state packages/tokens/figma-sync.json] [--limit 60] [--skip <name or ID>]... [--check]',
    );
  }

  const allListed = await readListing({
    path: values.collections === '-' ? '-' : resolve(values.collections),
  });
  const state = await readState({ path: resolve(values.state) });

  if (values.check) {
    process.stdout.write(
      `${describeDrift(findDrift({ listed: allListed, state }))}\n`,
    );
    return;
  }
  const listed = skipCollections({
    listed: allListed,
    state,
    skip: values.skip,
  });
  const skipped = allListed.filter(
    (collection) => !listed.includes(collection),
  );
  const skippedLine = `Skipped this sync: ${skipped.map(({ name }) => name).join(', ')}`;
  const { changed, unchanged } = planSync({ listed, state });

  if (changed.length === 0) {
    const lines = [NOTHING_CHANGED];
    if (skipped.length > 0) {
      lines.push(skippedLine);
    }
    process.stdout.write(`${lines.join('\n')}\n`);
    return;
  }

  const limit = Number(values.limit);
  const lines = [
    `Export ${String(changed.length)} of ${String(listed.length)} collections:`,
    ...changed.map(
      ({ id, name, total }) =>
        `- ${name} (${id}): offsets ${sliceOffsets({ total, limit }).join(', ')}${state?.collections[id] ? '' : ' (new: never synced)'}`,
    ),
  ];
  if (skipped.length > 0) {
    lines.push(skippedLine);
  }
  if (unchanged.length > 0) {
    lines.push(
      `Unchanged, reused from the last sync: ${unchanged.map(({ name }) => name).join(', ')}`,
    );
  }
  process.stdout.write(`${lines.join('\n')}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main();
}
