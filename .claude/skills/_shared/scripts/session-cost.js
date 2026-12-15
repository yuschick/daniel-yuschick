import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/*
 ** What an interactive skill run cost, read from Claude Code's transcript of
 ** the session and its subagents'. /refresh and /patch log their runs with it,
 ** so every skill's cost is measured the same way.
 */

/**
 * List prices in US dollars per million tokens, from Anthropic's model table
 * (2026-11-03). A cache write costs 1.25 times the input price for 5 minutes
 * and twice it for an hour, and a cache read a tenth. Checked against a
 * `claude -p` run, which reports its own cost: these give $0.749 for its $0.75.
 */
export const PRICES = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-opus-5-5': { input: 4, output: 20 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
};

const readLines = (file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((line) => {
      try {
        return [JSON.parse(line)];
      } catch {
        return [];
      }
    });

/** Every entry of a session, its subagents' included. */
export function readSession(transcript) {
  const folder = path.join(
    path.dirname(transcript),
    path.basename(transcript, '.jsonl'),
    'subagents',
  );
  const agents = existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => name.endsWith('.jsonl'))
        .flatMap((name) => readLines(path.join(folder, name)))
    : [];
  return [...readLines(transcript), ...agents];
}

/**
 * When the session's latest run of a skill started.
 *
 * @param {any[]} entries
 * @param {string} skill The command's name, without its slash.
 */
export function findSkillStart(entries, skill) {
  const start = `<command-name>/${skill}</command-name>`;
  return entries
    .filter(({ isSidechain, message, type }) => {
      const { content } = message ?? {};
      const text =
        typeof content === 'string' ? content : JSON.stringify(content);
      return type === 'user' && !isSidechain && text?.includes(start);
    })
    .map(({ timestamp }) => timestamp)
    .sort()
    .at(-1);
}

/** Each model's tokens, from transcript entries. A message is counted once. */
function countTokens(entries) {
  const seen = new Set();
  const models = {};
  for (const { message, type } of entries) {
    if (type !== 'assistant' || !message?.usage || seen.has(message.id))
      continue;
    seen.add(message.id);
    const { usage } = message;
    const total = (models[message.model] ??= {
      cacheHour: 0,
      cacheMinutes: 0,
      cached: 0,
      input: 0,
      output: 0,
      turns: 0,
    });
    const hour = usage.cache_creation?.ephemeral_1h_input_tokens;
    // Claude Code caches for an hour, so an unsplit write counts as one
    total.cacheHour += hour ?? usage.cache_creation_input_tokens ?? 0;
    total.cacheMinutes += usage.cache_creation?.ephemeral_5m_input_tokens ?? 0;
    total.cached += usage.cache_read_input_tokens ?? 0;
    total.input += usage.input_tokens ?? 0;
    total.output += usage.output_tokens ?? 0;
    total.turns += 1;
  }
  return models;
}

/** What tokens cost at list price, or null for a model without a price. */
function priceTokens(model, tokens) {
  const price = PRICES[model];
  if (!price) return null;
  return (
    (tokens.input * price.input +
      tokens.cacheMinutes * price.input * 1.25 +
      tokens.cacheHour * price.input * 2 +
      tokens.cached * price.input * 0.1 +
      tokens.output * price.output) /
    1_000_000
  );
}

/**
 * Time, turns, tokens and list cost between two times of a session.
 *
 * Tokens stay apart by kind, because they don't cost the same: one read from
 * the cache costs a fraction of a new one, and a long run is mostly those.
 * `listCostUSD` is the price on the API, for comparing runs. A run on a
 * subscription isn't billed for it.
 *
 * @param {{ end: string, entries: any[], start: string }} options
 */
export function measureSession({ end, entries, start }) {
  const inRun = entries.filter(
    ({ timestamp }) => timestamp >= start && timestamp <= end,
  );
  const models = countTokens(inRun);
  const costs = Object.entries(models).map(([model, tokens]) =>
    priceTokens(model, tokens),
  );
  return {
    seconds: Math.round((Date.parse(end) - Date.parse(start)) / 1000),
    turns: Object.values(models).reduce((sum, { turns }) => sum + turns, 0),
    listCostUSD: costs.includes(null)
      ? null
      : Number(costs.reduce((sum, cost) => sum + cost, 0).toFixed(4)),
    models: Object.fromEntries(
      Object.entries(models).map(([model, tokens]) => [
        model,
        {
          new: tokens.input + tokens.cacheHour + tokens.cacheMinutes,
          cached: tokens.cached,
          output: tokens.output,
        },
      ]),
    ),
  };
}

/**
 * The main session's transcript, whether a hook was given it or one of its
 * subagents' transcripts.
 *
 * @param {string} transcript
 */
export function mainTranscript(transcript) {
  const parts = transcript.split(path.sep);
  const index = parts.lastIndexOf('subagents');
  return index === -1
    ? transcript
    : `${parts.slice(0, index).join(path.sep)}.jsonl`;
}

/**
 * Each subagent of a session, with the prompt it was started with, so a
 * skill can find its own workers and reviewers by a line in their prompts.
 *
 * @param {string} transcript The main session's transcript.
 * @returns {{ id: string, prompt: string, entries: any[] }[]}
 */
export function readAgents(transcript) {
  const folder = path.join(
    path.dirname(transcript),
    path.basename(transcript, '.jsonl'),
    'subagents',
  );
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith('.jsonl'))
    .map((name) => {
      const entries = readLines(path.join(folder, name));
      const first = entries.find(({ type }) => type === 'user');
      const content = first?.message?.content;
      const prompt =
        typeof content === 'string'
          ? content
          : (content ?? [])
              .map((part) => (typeof part?.text === 'string' ? part.text : ''))
              .join('\n');
      return { id: name.replace(/\.jsonl$/, ''), prompt, entries };
    });
}

/** Entries of the main session only, without its subagents'. */
export function readMainEntries(transcript) {
  return readLines(transcript);
}
