import { readSpecEditErrors } from '../../_shared/scripts/spec-edits.js';

/*
 ** The check /pr runs on a tidy branch, run before committing: only spec
 ** Markdown changed, and every changed spec is still ready to build.
 */

const errors = await readSpecEditErrors();
for (const error of errors) console.error(`ERROR: ${error}`);
if (errors.length === 0) console.log('OK: every changed spec is ready.');
process.exitCode = errors.length > 0 ? 1 : 0;
