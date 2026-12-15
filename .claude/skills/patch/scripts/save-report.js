import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { readReport } from '../../_shared/scripts/check-review.js';

/*
 ** Claude Code runs this when a patch-reviewer stops (SubagentStop, from
 ** settings.json). It keeps the reviewer's own words, so the author never
 ** passes them along. The reviewer's own prompt names its report folder, so
 ** reviewers running at once never mix up their reports.
 */

/** The report folder a reviewer's prompt names, from its transcript. */
export function readReportFolder(transcript) {
  for (const line of transcript.split('\n')) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.type !== 'user') continue;
    const { content } = entry.message ?? {};
    const text =
      typeof content === 'string' ? content : JSON.stringify(content);
    const folder = /Report folder: ([^\n"\\]+)/.exec(text ?? '')?.[1]?.trim();
    if (folder) return folder;
  }
  return null;
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const transcript = input.agent_transcript_path;
  if (!transcript || !existsSync(transcript)) return;
  const folder = readReportFolder(readFileSync(transcript, 'utf8'));
  if (!folder || !existsSync(folder)) return;
  const report = readReport(input, 'VERDICT:');
  if (report !== null) writeFileSync(path.join(folder, 'report.md'), report);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
