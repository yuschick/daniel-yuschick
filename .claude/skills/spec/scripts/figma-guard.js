import { readFile } from 'node:fs/promises';

/*
 ** In a ship run, /spec runs headless, with no one there to read a use_figma
 ** prompt. use_figma can write to Figma, so the guard lets through exactly one
 ** call: the extract script, unchanged, for the node the conductor was given.
 ** The conductor, a script and never a model, sets the node in the session's
 ** environment, so nothing the model writes can change what is allowed.
 */

export const ENV = Object.freeze({
  fileKey: 'SHIP_FIGMA_FILE_KEY',
  nodeId: 'SHIP_FIGMA_NODE_ID',
});

const FILE_KEY = /^[0-9a-zA-Z]{22,128}$/;
const NODE_ID = /^\d+:\d+$/;
const PLACEHOLDER = '__NODE_ID__';

export const EXTRACT_SCRIPT = new URL(
  './extract-component.js',
  import.meta.url,
);

/**
 * Reads the extract script that a ship run may send.
 *
 * @returns {Promise<string>}
 */
export function readExtractScript() {
  return readFile(EXTRACT_SCRIPT, 'utf8');
}

/**
 * Whether this session was started by the ship conductor.
 *
 * @param {Record<string, string | undefined>} env
 * @returns {boolean}
 */
export function isShipRun(env) {
  return env[ENV.fileKey] !== undefined || env[ENV.nodeId] !== undefined;
}

/**
 * Judges one use_figma call. Outside a ship run it returns null, so the
 * call prompts as usual. In a ship run it always decides, and anything it
 * can't prove is the extract script for the conductor's node is denied.
 *
 * @param {{ toolInput: unknown, env: Record<string, string | undefined>, script: string }} options
 * @returns {{ decision: 'allow' | 'deny', reason: string } | null}
 */
export function decideFigmaGuard({ toolInput, env, script }) {
  if (!isShipRun(env)) return null;

  const deny = (reason) => ({
    decision: 'deny',
    reason: `Ship run: ${reason} use_figma may only send the unchanged extract script for the conductor's node.`,
  });

  const fileKey = env[ENV.fileKey] ?? '';
  const nodeId = env[ENV.nodeId] ?? '';
  if (!FILE_KEY.test(fileKey)) {
    return deny(`${ENV.fileKey} isn't a valid Figma file key.`);
  }
  if (!NODE_ID.test(nodeId)) {
    return deny(`${ENV.nodeId} isn't a node ID like 148:2149.`);
  }
  if (script.split(PLACEHOLDER).length !== 2) {
    return deny(`the extract script must hold ${PLACEHOLDER} exactly once.`);
  }

  const input = /** @type {{ fileKey?: unknown, code?: unknown }} */ (
    toolInput ?? {}
  );
  if (input.fileKey !== fileKey) {
    return deny(
      `the call targets file ${String(input.fileKey)}, not ${fileKey}.`,
    );
  }

  // Only whitespace at either end may differ: anything else is a different script.
  const expected = script.replace(PLACEHOLDER, nodeId).trim();
  if (typeof input.code !== 'string' || input.code.trim() !== expected) {
    return deny(
      'the code isn’t the extract script with only the node ID filled in.',
    );
  }

  return {
    decision: 'allow',
    reason: `Ship run: the unchanged extract script for node ${nodeId}.`,
  };
}
