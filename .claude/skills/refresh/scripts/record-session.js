import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { project } from '../../_shared/scripts/project.js';
import { git } from '../../_shared/scripts/verification.js';
import { addRun, summarizeSession } from './runs.js';

/*
 ** Claude Code runs this after every Bash call (PostToolUse, from
 ** settings.json). It does nothing until check-update.js passes in a /refresh
 ** session, then logs what the run has cost so far, from the session's
 ** transcript and its reviewer's. A rerun replaces the entry, so the log ends
 ** with the run's last check before it's committed. Measuring never blocks.
 */

const PASS = /UPDATE: PASS/;
const CHECK = /refresh\/scripts\/check-update\.js --article ([a-z0-9-]+)/;
const START = '<command-name>/refresh</command-name>';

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

/** When the session's latest /refresh started. */
export function findStart(entries) {
  return entries
    .filter(({ isSidechain, message, type }) => {
      const { content } = message ?? {};
      const text =
        typeof content === 'string' ? content : JSON.stringify(content);
      return type === 'user' && !isSidechain && text?.includes(START);
    })
    .map(({ timestamp }) => timestamp)
    .sort()
    .at(-1);
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const slug = CHECK.exec(input.tool_input?.command ?? '')?.[1];
  const output = JSON.stringify(input.tool_response ?? '');
  if (!slug || !PASS.test(output) || !input.transcript_path) return;
  process.chdir(input.cwd ?? process.cwd());
  const root = git(['rev-parse', '--show-toplevel']);
  if (root.ok) process.chdir(root.output);

  const entries = readSession(input.transcript_path);
  const start = findStart(entries);
  if (!start) return;
  const file = path.join(project.articles.ledgers, 'runs.json');
  const findings = JSON.parse(
    readFileSync(
      path.join(project.articles.ledgers, slug, 'findings.json'),
      'utf8',
    ),
  );
  const run = summarizeSession({
    end: new Date().toISOString(),
    entries,
    findings,
    session: input.session_id,
    slug,
    start,
  });
  const runs = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  writeFileSync(file, `${JSON.stringify(addRun(runs, run), null, 2)}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(`record-session: ${error.message}`);
  }
}
