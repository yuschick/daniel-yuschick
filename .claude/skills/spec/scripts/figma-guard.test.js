import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ENV,
  decideFigmaGuard,
  isShipRun,
  readExtractScript,
} from './figma-guard.js';

const FILE_KEY = 'HiDiGLs2OsVWyqnCo7aEjF';
const NODE_ID = '148:2149';
const SCRIPT = await readExtractScript();
const EXTRACT = SCRIPT.replace('__NODE_ID__', NODE_ID);
const SHIP_ENV = { [ENV.fileKey]: FILE_KEY, [ENV.nodeId]: NODE_ID };
const HOOK = fileURLToPath(new URL('./spec-hooks.js', import.meta.url));

const call = (overrides = {}) => ({
  fileKey: FILE_KEY,
  code: EXTRACT,
  description: 'Extract component facts',
  ...overrides,
});

const decide = (toolInput, env = SHIP_ENV, script = SCRIPT) =>
  decideFigmaGuard({ toolInput, env, script });

describe('decideFigmaGuard', () => {
  it('stays out of the way outside a ship run', () => {
    assert.equal(isShipRun({}), false);
    assert.equal(decide(call({ code: 'figma.root.remove()' }), {}), null);
  });

  it('allows the unchanged extract script for the conductor’s node', () => {
    assert.equal(decide(call()).decision, 'allow');
  });

  it('tolerates whitespace at either end only', () => {
    assert.equal(
      decide(call({ code: `\n  ${EXTRACT}\n\n` })).decision,
      'allow',
    );
  });

  for (const [name, toolInput, reason] of [
    [
      'a write to Figma',
      call({ code: 'figma.currentPage.selection[0].remove()' }),
      /isn’t the extract script/,
    ],
    [
      'the extract script with one extra line',
      call({ code: `${EXTRACT}\nfigma.root.children[0].remove();` }),
      /isn’t the extract script/,
    ],
    [
      'the extract script for another node',
      call({ code: SCRIPT.replace('__NODE_ID__', '1:2') }),
      /isn’t the extract script/,
    ],
    [
      'the placeholder left unfilled',
      call({ code: SCRIPT }),
      /isn’t the extract script/,
    ],
    ['another file', call({ fileKey: 'b'.repeat(22) }), /targets file b{22}/],
    ['no code', call({ code: undefined }), /isn’t the extract script/],
    ['no input at all', undefined, /targets file undefined/],
  ]) {
    it(`denies ${name}`, () => {
      const result = decide(toolInput);
      assert.equal(result.decision, 'deny');
      assert.match(result.reason, reason);
    });
  }

  for (const [name, env, reason] of [
    ['only a node ID', { [ENV.nodeId]: NODE_ID }, /SHIP_FIGMA_FILE_KEY/],
    ['only a file key', { [ENV.fileKey]: FILE_KEY }, /SHIP_FIGMA_NODE_ID/],
    [
      'a URL-style node ID',
      { ...SHIP_ENV, [ENV.nodeId]: '148-2149' },
      /SHIP_FIGMA_NODE_ID/,
    ],
    [
      'an empty file key',
      { ...SHIP_ENV, [ENV.fileKey]: '' },
      /SHIP_FIGMA_FILE_KEY/,
    ],
  ]) {
    it(`denies a ship run with ${name}`, () => {
      const result = decide(call(), env);
      assert.equal(result.decision, 'deny');
      assert.match(result.reason, reason);
    });
  }

  it('denies when the script no longer holds exactly one placeholder', () => {
    assert.equal(decide(call(), SHIP_ENV, EXTRACT).decision, 'deny');
    assert.equal(
      decide(call(), SHIP_ENV, `${SCRIPT}\n// __NODE_ID__`).decision,
      'deny',
    );
  });
});

describe('spec-hooks.js', () => {
  const run = (stdin, env) =>
    spawnSync(process.execPath, [HOOK], {
      input: stdin,
      encoding: 'utf8',
      env: { PATH: process.env.PATH, ...env },
    });
  const decisionOf = (result) =>
    JSON.parse(result.stdout).hookSpecificOutput.permissionDecision;
  const event = (toolInput) =>
    JSON.stringify({
      hook_event_name: 'PreToolUse',
      tool_name: 'mcp__claude_ai_Figma__use_figma',
      tool_input: toolInput,
    });

  it('prints nothing outside a ship run, so the call prompts', () => {
    const result = run(event(call({ code: 'figma.root.remove()' })), {});
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
  });

  it('allows the extract script in a ship run', () => {
    assert.equal(decisionOf(run(event(call()), SHIP_ENV)), 'allow');
  });

  it('denies any other code in a ship run', () => {
    const result = run(event(call({ code: 'figma.root.remove()' })), SHIP_ENV);
    assert.equal(decisionOf(result), 'deny');
  });

  it('denies a tool call it can’t read in a ship run', () => {
    assert.equal(decisionOf(run('not json', SHIP_ENV)), 'deny');
  });
});
