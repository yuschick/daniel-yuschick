import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { fnv1a } from './hash.js';
import {
  FORMAT_VERSION,
  IN_SYNC,
  describeDrift,
  findDrift,
  fingerprintCollection,
  planSync,
  readListing,
  readState,
  skipCollections,
  sliceOffsets,
} from './sync-plan.js';

const payload = {
  collection: { id: 'C:1', name: 'Portfolio Space', modes: ['Default'] },
  total: 2,
  variables: [
    {
      id: 'V:2',
      name: 'dy/space/s',
      type: 'FLOAT',
      description: '',
      scopes: ['GAP'],
      values: { Default: 8 },
    },
    {
      id: 'V:1',
      name: 'dy/space/xs',
      type: 'FLOAT',
      description: '',
      scopes: ['GAP'],
      values: { Default: 4 },
    },
  ],
};

/** @param {{ id: string, fingerprint: string }} options */
const listedCollection = ({ id, fingerprint }) => ({
  id,
  name: `Collection ${id}`,
  modes: ['Default'],
  total: 1,
  fingerprint,
});

/**
 * Returns the sort-and-hash core of a fingerprint function, without
 * whitespace, so the two copies can be compared.
 *
 * @param {{ source: string }} options
 */
const fingerprintCore = ({ source }) => {
  const start = source.indexOf('const sorted =');
  const end = source.indexOf('variables: sorted }));', start);
  return source.slice(start, end).replace(/\s+/g, '');
};

describe('fingerprintCollection', () => {
  it('is identical to the copy in the Figma export script', async () => {
    const packageSource = await readFile(
      new URL('./sync-plan.js', import.meta.url),
      'utf8',
    );
    const skillSource = await readFile(
      new URL(
        '../../../.claude/skills/sync-tokens/scripts/export-variables.js',
        import.meta.url,
      ),
      'utf8',
    );
    const packageCore = fingerprintCore({ source: packageSource });
    assert.ok(packageCore.includes('.sort('), 'fingerprint not found');
    assert.equal(fingerprintCore({ source: skillSource }), packageCore);
  });

  it('ignores the order Figma lists variables in', () => {
    const reordered = {
      ...payload,
      variables: [...payload.variables].reverse(),
    };
    assert.equal(
      fingerprintCollection({ payload }),
      fingerprintCollection({ payload: reordered }),
    );
  });

  it('changes when a value changes', () => {
    const [first, second] = payload.variables;
    const changed = {
      ...payload,
      variables: [first, { ...second, values: { Default: 6 } }],
    };
    assert.notEqual(
      fingerprintCollection({ payload }),
      fingerprintCollection({ payload: changed }),
    );
  });
});

describe('planSync', () => {
  const listed = [
    listedCollection({ id: 'C:1', fingerprint: 'aaaaaaaa' }),
    listedCollection({ id: 'C:2', fingerprint: 'bbbbbbbb' }),
  ];
  const state = {
    formatVersion: FORMAT_VERSION,
    collections: {
      'C:1': { name: 'Collection C:1', fingerprint: 'aaaaaaaa', files: [] },
      'C:2': { name: 'Collection C:2', fingerprint: 'cccccccc', files: [] },
    },
  };

  it('exports only collections whose fingerprint changed', () => {
    const { changed, unchanged } = planSync({ listed, state });
    assert.deepEqual(
      changed.map(({ id }) => id),
      ['C:2'],
    );
    assert.deepEqual(
      unchanged.map(({ id }) => id),
      ['C:1'],
    );
  });

  it('exports everything before the first sync', () => {
    assert.equal(planSync({ listed, state: undefined }).changed.length, 2);
  });

  it('exports everything after the format version changes', () => {
    const stale = { ...state, formatVersion: FORMAT_VERSION - 1 };
    assert.equal(planSync({ listed, state: stale }).changed.length, 2);
  });
});

describe('findDrift', () => {
  const state = {
    formatVersion: FORMAT_VERSION,
    collections: {
      'C:1': { name: 'Collection C:1', fingerprint: 'aaaaaaaa', files: [] },
      'C:2': { name: 'Collection C:2', fingerprint: 'bbbbbbbb', files: [] },
    },
  };

  it('finds nothing when every fingerprint matches', () => {
    const listed = [
      listedCollection({ id: 'C:1', fingerprint: 'aaaaaaaa' }),
      listedCollection({ id: 'C:2', fingerprint: 'bbbbbbbb' }),
    ];
    assert.deepEqual(findDrift({ listed, state }), {
      changed: [],
      added: [],
      removed: [],
    });
  });

  it('names changed, new and removed collections', () => {
    const listed = [
      listedCollection({ id: 'C:1', fingerprint: 'cccccccc' }),
      listedCollection({ id: 'C:3', fingerprint: 'dddddddd' }),
    ];
    assert.deepEqual(findDrift({ listed, state }), {
      changed: ['Collection C:1'],
      added: ['Collection C:3'],
      removed: ['Collection C:2'],
    });
  });

  it("doesn't count a format version bump as drift", () => {
    const listed = [
      listedCollection({ id: 'C:1', fingerprint: 'aaaaaaaa' }),
      listedCollection({ id: 'C:2', fingerprint: 'bbbbbbbb' }),
    ];
    const stale = { ...state, formatVersion: FORMAT_VERSION - 1 };
    assert.equal(describeDrift(findDrift({ listed, state: stale })), IN_SYNC);
  });

  it('flags changed and removed collections as drift', () => {
    assert.equal(
      describeDrift({
        changed: ['Portfolio Color'],
        added: [],
        removed: ['Portfolio Space'],
      }),
      'DRIFT: Figma has changed since the last /sync-tokens.\n- Portfolio Color: changed\n- Portfolio Space: removed from Figma',
    );
  });

  it('notes a never-synced collection without calling it drift', () => {
    assert.equal(
      describeDrift({ changed: [], added: ['Logical CSS'], removed: [] }),
      `${IN_SYNC}\nNever synced, so not checked: Logical CSS`,
    );
  });
});

describe('skipCollections', () => {
  const listed = [
    listedCollection({ id: 'C:1', fingerprint: 'aaaaaaaa' }),
    listedCollection({ id: 'C:2', fingerprint: 'bbbbbbbb' }),
    listedCollection({ id: 'C:3', fingerprint: 'cccccccc' }),
  ];
  const state = {
    formatVersion: FORMAT_VERSION,
    collections: {
      'C:1': { name: 'Collection C:1', fingerprint: 'aaaaaaaa', files: [] },
    },
  };

  it('leaves out new collections matched by name or ID', () => {
    const kept = skipCollections({
      listed,
      state,
      skip: ['Collection C:2', 'C:3'],
    });
    assert.deepEqual(
      kept.map(({ id }) => id),
      ['C:1'],
    );
  });

  it('keeps every collection when nothing is skipped', () => {
    assert.equal(skipCollections({ listed, state, skip: [] }).length, 3);
  });

  it('refuses to skip a collection that has been synced', () => {
    assert.throws(
      () => skipCollections({ listed, state, skip: ['Collection C:1'] }),
      /already synced/,
    );
  });

  it('rejects a name that is not in the listing', () => {
    assert.throws(
      () => skipCollections({ listed, state, skip: ['Collection C:9'] }),
      /Not in the collection listing.*Collection C:9/,
    );
  });
});

describe('sliceOffsets', () => {
  it('covers every variable with slices of the given size', () => {
    assert.deepEqual(sliceOffsets({ total: 116, limit: 60 }), [0, 60]);
    assert.deepEqual(sliceOffsets({ total: 60, limit: 60 }), [0]);
    assert.deepEqual(sliceOffsets({ total: 0, limit: 60 }), [0]);
  });
});

describe('readListing', () => {
  it('rejects a listing altered after it left Figma', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'sync-plan-'));
    const path = join(dir, 'collections.json');
    const listingPayload = {
      collections: [listedCollection({ id: 'C:1', fingerprint: 'aaaaaaaa' })],
    };
    const hash = fnv1a(JSON.stringify(listingPayload));

    await writeFile(path, JSON.stringify({ hash, payload: listingPayload }));
    assert.equal((await readListing({ path })).length, 1);

    listingPayload.collections[0].total = 99;
    await writeFile(path, JSON.stringify({ hash, payload: listingPayload }));
    await assert.rejects(readListing({ path }), /altered after leaving Figma/);
  });

  it('reads the listing from stdin when the path is -', async () => {
    const listingPayload = {
      collections: [listedCollection({ id: 'C:1', fingerprint: 'aaaaaaaa' })],
    };
    const text = JSON.stringify({
      hash: fnv1a(JSON.stringify(listingPayload)),
      payload: listingPayload,
    });
    const listed = await readListing({
      path: '-',
      readStdin: () => Promise.resolve(text),
    });
    assert.equal(listed[0].id, 'C:1');
  });
});

describe('readState', () => {
  it('returns undefined before the first sync', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'sync-plan-'));
    assert.equal(
      await readState({ path: join(dir, 'figma-sync.json') }),
      undefined,
    );
  });
});
