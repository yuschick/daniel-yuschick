import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/*
 ** Runs before every shell command (PreToolUse, from settings.json), in the
 ** main session and in every subagent. On a `patch/*` branch it hands the call
 ** to /pr's guard, so a sweep's workers can push and open a PR only with the
 ** exact commands /pr's prepare script printed for the commit it verified.
 ** Anywhere else it does nothing.
 */

const PR_GUARD = fileURLToPath(
  new URL('../../pr/scripts/pr-hooks.js', import.meta.url),
);
const stdin = readFileSync(0, 'utf8');
let cwd;
try {
  cwd = JSON.parse(stdin).cwd;
} catch {
  cwd = undefined;
}
const branch = spawnSync('git', ['branch', '--show-current'], {
  cwd,
  encoding: 'utf8',
}).stdout.trim();

// Unreadable input goes to the guard, which denies it.
if (cwd === undefined || branch.startsWith('patch/')) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [PR_GUARD], {
    encoding: 'utf8',
    input: stdin,
  });
  process.stdout.write(stdout);
  process.stderr.write(stderr);
  process.exitCode = status ?? 2;
}
