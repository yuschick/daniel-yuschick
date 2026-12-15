import { parseArgs } from 'node:util';

import {
  LOCKFILE,
  changedFiles,
  isFixFile,
  readState,
  writeState,
} from './patch.js';
import { project } from '../../_shared/scripts/project.js';

/*
 ** Ends a run that can't fix its package safely, such as a patched version
 ** only a new major of a parent allows. The attempt is undone first, so the
 ** branch records the run and the question, and nothing else.
 */

const { values } = parseArgs({
  options: {
    package: { type: 'string' },
    reason: { type: 'string' },
    question: { type: 'string' },
  },
});
if (!values.package || !values.reason) {
  console.error(
    'Usage: park.js --package <name> --reason "<why>" [--question "<for the approver>"]',
  );
  process.exit(1);
}

const leftover = changedFiles().filter(
  (file) => isFixFile(file) && file !== project.patch.runs,
);
if (leftover.length > 0) {
  console.error(
    `Undo the attempt first: git restore ${leftover.join(' ')} (${LOCKFILE} must match the default branch).`,
  );
  process.exit(1);
}

const state = readState(values.package);
state.outcome = 'blocked';
state.blocked = { reason: values.reason, question: values.question ?? null };
writeState(state);
console.log(`PARKED: ${values.package}: ${values.reason}`);
