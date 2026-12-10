import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

import {
  appendEntry,
  SPEC_REVIEWS_FILE,
  summarizeSpecReport,
} from '../../_shared/scripts/build-evals.js';
import { readReport } from '../../_shared/scripts/check-review.js';
import { project } from '../../_shared/scripts/project.js';
import { git } from '../../_shared/scripts/verification.js';

/*
 ** Claude Code runs this when a spec-reviewer stops (SubagentStop, from
 ** settings.json), so every spec review is measured, whether /spec, /review or
 ** a page spec written by hand started it. It records the verdict and the
 ** findings by label for the conformance record, and never blocks: a review it
 ** can't read is skipped.
 */

const SPEC_PATH = new RegExp(
  [
    `${project.paths.specs}/([a-z][a-z0-9-]*)/\\1\\.md`,
    `${project.pages.specs}/([a-z][a-z0-9-]*)\\.md`,
  ].join('|'),
);

/**
 * The spec a reviewer was given: the first spec path in its task, which is
 * the first user message of its own transcript.
 *
 * @param {string} transcript
 * @returns {string | null} The spec's name, as its cache folder is named.
 */
export function findReviewedSpec(transcript) {
  for (const line of transcript.split('\n')) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.type !== 'user') continue;
    const content = entry.message?.content;
    const text =
      typeof content === 'string'
        ? content
        : (content ?? [])
            .map((part) => (part.type === 'text' ? part.text : ''))
            .join('\n');
    const match = text.match(SPEC_PATH);
    if (match) return match[1] ?? match[2] ?? null;
  }
  return null;
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  // The cache /pr reads is in the checkout the review ran in.
  process.chdir(input.cwd ?? process.cwd());
  const root = git(['rev-parse', '--show-toplevel']);
  if (root.ok) process.chdir(root.output);
  const path = input.agent_transcript_path;
  if (!path || !existsSync(path)) return;
  const spec = findReviewedSpec(readFileSync(path, 'utf8'));
  const report = readReport(input);
  if (spec === null || report === null) return;
  appendEntry(`node_modules/.cache/spec/${spec}`, SPEC_REVIEWS_FILE, {
    at: new Date().toISOString(),
    ...summarizeSpecReport(report),
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    // Measuring never blocks a review.
    console.error(`record-review: ${error.message}`);
  }
}
