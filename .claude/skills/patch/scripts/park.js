import { parseArgs } from 'node:util';

import {
  changedFiles,
  isRecordFile,
  itemArgument,
  readState,
  writeState,
} from './patch.js';

/*
 ** Ends a run that can't fix its item safely, such as a patched version only
 ** a new major of a parent allows. The attempt is undone first, so the branch
 ** records the run and the question, and nothing else.
 */

const { values } = parseArgs({
  strict: false,
  options: {
    reason: { type: 'string' },
    question: { type: 'string' },
  },
});
const item = itemArgument();
if (typeof values.reason !== 'string') {
  console.error(
    'Usage: park.js --package <name> | --alert <number> --reason "<why>" [--question "<for the approver>"]',
  );
  process.exit(1);
}

const leftover = changedFiles().filter((file) => !isRecordFile(file));
if (leftover.length > 0) {
  console.error(
    `Undo the attempt first: git restore --source=origin/main --staged --worktree -- ${leftover.join(' ')}`,
  );
  process.exit(1);
}

const state = readState(item);
state.outcome = 'blocked';
state.blocked = {
  reason: values.reason,
  question: typeof values.question === 'string' ? values.question : null,
};
writeState(state);
console.log(`PARKED: ${item}: ${values.reason}`);
