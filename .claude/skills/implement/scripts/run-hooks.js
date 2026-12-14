import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/*
 ** Claude Code calls this, not implement-hooks.js. It imports nothing from the skill,
 ** so a half-finished edit to the hooks can't lock a session that isn't building:
 ** off an `implement/*` branch it stops here, and on one a crash still blocks.
 **
 ** A skill's own hooks never run inside a subagent, so settings.json registers the
 ** guards a second time with `--agents`. Those act only on a subagent's calls: the
 ** main session is guarded by the skill, and only once /implement runs.
 */

const IMPLEMENT_HOOKS = fileURLToPath(
  new URL('implement-hooks.js', import.meta.url),
);
const stdin = readFileSync(0, 'utf8');

function readInput() {
  try {
    return JSON.parse(stdin);
  } catch {
    return {};
  }
}

const { cwd, agent_id: agentId } = readInput();
// Unreadable input has no `cwd` either, and still goes to the hooks below.
const isMainSessionCall =
  process.argv.includes('--agents') && cwd !== undefined && !agentId;

// These run on every tool call in the repo, so skip git when there's no subagent.
const branch = isMainSessionCall
  ? ''
  : spawnSync('git', ['branch', '--show-current'], { cwd, encoding: 'utf8' })
      .stdout;

// The approver can start /implement from any branch, so its prompt always goes through.
const isImplementPrompt =
  process.argv[2] === 'prompt' && stdin.includes('/implement');

// Unreadable input goes to the hooks, which fail closed on it.
if (
  isImplementPrompt ||
  cwd === undefined ||
  /^implement\//.test(branch.trim())
) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [IMPLEMENT_HOOKS, ...process.argv.slice(2)],
    { encoding: 'utf8', input: stdin },
  );
  process.stdout.write(stdout);
  process.stderr.write(stderr);
  process.exitCode = status ?? 2;
}
