import {
  fixHash,
  itemArgument,
  readState,
  reviewReasons,
  writeState,
} from './patch.js';

/*
 ** Ends an item's run: fixed when the gates, and any review the fix needs,
 ** passed on this exact fix; blocked when park.js parked it. The hook that
 ** watches for `RECORD:` measures the run and writes its file, which is
 ** committed with the fix.
 */

const item = itemArgument();
const state = readState(item);

if (state.outcome !== 'blocked') {
  const hash = fixHash();
  const gates = state.gates.at(-1);
  const review = state.reviews.at(-1);
  if (!gates?.passed || gates.fixHash !== hash) {
    console.error('The gates must pass on this exact fix first.');
    process.exit(1);
  }
  if (
    reviewReasons(state).length > 0 &&
    (review?.verdict !== 'PASS' || review.fixHash !== hash)
  ) {
    console.error('This fix needs a passing cold review first.');
    process.exit(1);
  }
  state.outcome = 'fixed';
  writeState(state);
}
console.log(`RECORD: ${item} ${state.outcome}`);
