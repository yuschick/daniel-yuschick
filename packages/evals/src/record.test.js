import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

import {
  LOG_DIRECTORY,
  readRecords,
  recordFileName,
  SCHEMA_VERSION,
  validateRecord,
  writeRecord,
} from './record.js';

/** @returns {import('./record.js').ConformanceRecord} */
const makeRecord = (overrides = {}) => ({
  schemaVersion: SCHEMA_VERSION,
  createdAt: '2026-12-08T10:15:00.123Z',
  source: {
    kind: 'pr',
    branch: 'feat/Conformance_Scorer',
    commit: 'a'.repeat(40),
    isDirty: false,
  },
  ruleset: {
    hash: '0123456789abcdef',
    tools: { eslint: '10', stylelint: '17' },
  },
  targets: [
    {
      medium: 'code',
      name: 'portfolio',
      workspace: 'apps/portfolio',
      paths: ['apps/portfolio'],
      files: 1,
      lines: 1,
      conformance: {
        rate: 1,
        passed: 1,
        applicable: 1,
        violations: 0,
        checks: [],
      },
      escapeHatches: {
        total: 0,
        meetingGen01: 0,
        byTool: { eslint: 0, stylelint: 0, typescript: 0 },
        byRule: {},
        items: [],
      },
      adoption: {
        rate: null,
        system: 0,
        raw: 0,
        byComponent: {},
        rawByElement: {},
      },
      unparsed: [],
    },
  ],
  build: null,
  eval: null,
  ...overrides,
});

describe('validateRecord', () => {
  it('accepts a well-formed record', () => {
    assert.deepEqual(validateRecord(makeRecord()), []);
  });

  it('names what’s wrong', () => {
    const errors = validateRecord(
      makeRecord({
        schemaVersion: 0,
        source: { kind: 'ci', branch: '', commit: 'a', isDirty: 'no' },
        targets: [],
      }),
    );
    assert.ok(errors.some((error) => /schemaVersion/.test(error)));
    assert.ok(errors.some((error) => /source.kind/.test(error)));
    assert.ok(errors.some((error) => /source.branch/.test(error)));
    assert.ok(errors.some((error) => /isDirty/.test(error)));
    assert.ok(errors.some((error) => /targets/.test(error)));
  });

  it('requires a medium, and adoption for a design target', () => {
    const [target] = makeRecord().targets;
    const errors = validateRecord(
      makeRecord({
        targets: [
          { ...target, medium: 'paper' },
          { ...target, medium: 'design', adoption: null },
        ],
      }),
    );
    assert.ok(errors.some((error) => /targets\[0\].medium/.test(error)));
    assert.ok(errors.some((error) => /targets\[1\].adoption/.test(error)));
  });

  it('ties eval to an eval source', () => {
    const evalRun = {
      promptId: 'login',
      rung: 'none',
      repeat: 1,
      model: 'm',
      usage: null,
    };
    assert.ok(validateRecord(makeRecord({ eval: evalRun })).length > 0);
    assert.deepEqual(
      validateRecord(
        makeRecord({
          eval: evalRun,
          source: { ...makeRecord().source, kind: 'eval' },
        }),
      ),
      [],
    );
  });

  it('requires a build to name its skill and component', () => {
    assert.ok(
      validateRecord(makeRecord({ build: { skill: 'implement' } })).length > 0,
    );
  });

  it('accepts a record with no usage, and checks each skill run in one', () => {
    const run = {
      skill: 'implement',
      session: 'session',
      startedAt: '2026-12-15T10:00:00.000Z',
      seconds: 600,
      turns: 40,
      listCostUSD: null,
      models: { 'claude-opus-5-5': { new: 1, cached: 2, output: 3 } },
    };
    assert.deepEqual(validateRecord(makeRecord({ usage: [run] })), []);
    assert.deepEqual(
      validateRecord(makeRecord({ usage: [{ ...run, seconds: '600' }] })),
      [
        'usage[0] must have a skill, startedAt, seconds, turns, listCostUSD and models.',
      ],
    );
    assert.ok(validateRecord(makeRecord({ usage: run })).length > 0);
  });
});

describe('recordFileName', () => {
  it('sorts by time and is safe on any file system', () => {
    assert.equal(
      recordFileName(makeRecord()),
      '2026-12-08T101500Z-feat-conformance-scorer.json',
    );
  });

  it('names an eval run’s prompt, rung and repeat', () => {
    assert.equal(
      recordFileName(
        makeRecord({
          eval: {
            promptId: 'login',
            rung: 'agents',
            repeat: 2,
            model: 'm',
            usage: null,
          },
        }),
      ),
      '2026-12-08T101500Z-feat-conformance-scorer-login-agents-2.json',
    );
  });
});

describe('the log', () => {
  let root = '';

  before(async () => {
    root = await mkdtemp(path.join(tmpdir(), 'dy-evals-'));
  });
  after(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it('writes one file per record and never overwrites one', async () => {
    const file = await writeRecord({ root, record: makeRecord() });
    assert.equal(
      file,
      `${LOG_DIRECTORY}/2026-12-08T101500Z-feat-conformance-scorer.json`,
    );
    await assert.rejects(writeRecord({ root, record: makeRecord() }), /EEXIST/);
    await assert.rejects(
      writeRecord({ root, record: makeRecord({ targets: [] }) }),
      /Invalid record/,
    );
  });

  it('reads records oldest first, and reports invalid files', async () => {
    await writeRecord({
      root,
      record: makeRecord({ createdAt: '2026-12-01T09:00:00.000Z' }),
    });
    await writeFile(path.join(root, LOG_DIRECTORY, 'broken.json'), '{');
    const { records, invalid } = await readRecords(
      path.join(root, LOG_DIRECTORY),
    );

    assert.deepEqual(
      records.map((record) => record.createdAt),
      ['2026-12-01T09:00:00.000Z', '2026-12-08T10:15:00.123Z'],
    );
    assert.deepEqual(
      invalid.map((entry) => entry.file),
      ['broken.json'],
    );
    assert.equal((await readdir(path.join(root, LOG_DIRECTORY))).length, 3);
  });
});
