import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, it } from 'node:test';

import { parseSections } from '../../_shared/scripts/handoff.js';
import { project } from '../../_shared/scripts/project.js';
import {
  buildCommands,
  checkHandoff,
  decideGuard,
  findOpenPr,
  findWorkCommit,
  isLogOnlyCommit,
  isOutbound,
  lastApproved,
  logConformance,
  planUpdate,
  readyPath,
  renderBody,
  shellQuote,
  verifyBranch,
} from './pr.js';

const HEAD = 'a'.repeat(40);
const HANDOFF = {
  skill: 'spec',
  branch: 'spec/chip',
  head: HEAD,
  base: 'main',
  title: 'docs(specs): add Chip spec',
  draft: false,
  body: { "What's Changed": 'Adds the Chip spec.' },
};
const current = { branch: 'spec/chip', head: HEAD };

describe('the handoff', () => {
  it('accepts a handoff for this branch at this commit', () => {
    assert.deepEqual(checkHandoff(HANDOFF, current), []);
  });

  it('refuses a branch that moved since the handoff', () => {
    const [error] = checkHandoff(HANDOFF, { ...current, head: 'b'.repeat(40) });
    assert.match(error, /moved since the handoff/);
  });

  it('refuses another branch’s handoff, or another skill’s branch', () => {
    assert.ok(
      checkHandoff(HANDOFF, { ...current, branch: 'spec/tag' }).length > 0,
    );
    assert.ok(
      checkHandoff(
        { ...HANDOFF, skill: 'implement', draft: true },
        current,
      ).some((error) => /implement\/ branch/.test(error)),
    );
    assert.ok(
      checkHandoff({ ...HANDOFF, skill: 'sync-icons' }, current).some((error) =>
        /icons\/ branch/.test(error),
      ),
    );
    assert.deepEqual(
      checkHandoff(
        { ...HANDOFF, skill: 'sync-icons', branch: 'icons/sync-1' },
        { ...current, branch: 'icons/sync-1' },
      ),
      [],
    );
  });

  it('lets /retro hand off a session’s own branch', () => {
    assert.deepEqual(
      checkHandoff(
        { ...HANDOFF, skill: 'retro', branch: 'feat/x' },
        { ...current, branch: 'feat/x' },
      ),
      [],
    );
  });

  it('keeps a build’s PR a draft', () => {
    const build = {
      ...HANDOFF,
      skill: 'implement',
      branch: 'implement/chip',
      draft: false,
    };
    assert.ok(
      checkHandoff(build, { ...current, branch: 'implement/chip' }).some(
        (error) => /draft/.test(error),
      ),
    );
  });

  it('refuses a missing field or an unknown skill', () => {
    assert.ok(checkHandoff({ ...HANDOFF, title: '' }, current).length > 0);
    assert.ok(checkHandoff({ ...HANDOFF, skill: 'grill' }, current).length > 0);
    assert.ok(checkHandoff({ ...HANDOFF, body: {} }, current).length > 0);
  });

  it('reads a body’s sections in order and refuses text before the first', () => {
    assert.deepEqual(
      parseSections(
        "## What's Changed\n\nA.\n\n## Decisions\n\n- D1\n\n## Empty\n",
      ),
      {
        "What's Changed": 'A.',
        Decisions: '- D1',
      },
    );
    assert.throws(() => parseSections('Intro\n## A\nB'));
  });
});

describe('verifying a branch', () => {
  const passing = () => ({ status: 0, output: '' });
  const failing = () => ({ status: 1, output: 'boom' });

  it('checks a token sync by building the tokens, never a handoff command', async () => {
    const commands = [];
    const run = (command) => (commands.push(command), passing());
    await verifyBranch({ skill: 'sync-tokens', branch: 'tokens/sync-1', run });
    assert.deepEqual(commands, [project.commands.buildTokens]);
  });

  it('checks an icon sync by building the icons, never a handoff command', async () => {
    const commands = [];
    const run = (command) => (commands.push(command), passing());
    await verifyBranch({ skill: 'sync-icons', branch: 'icons/sync-1', run });
    assert.deepEqual(commands, [project.commands.buildIcons]);
  });

  it('runs the repo checks for a retro or a branch no skill handed off', async () => {
    for (const skill of ['retro', null]) {
      const commands = [];
      await verifyBranch({
        skill,
        branch: 'x/y',
        run: (command) => (commands.push(command), passing()),
      });
      assert.deepEqual(commands, project.commands.verify);
    }
  });

  it('checks a tidy branch by its spec edits and formatting, never a handoff command', async () => {
    const commands = [];
    const checks = await verifyBranch({
      skill: 'tidy',
      branch: 'tidy/2026-11-30',
      run: (command) => (commands.push(command), passing()),
      readSpecEdits: async () => ['chip: unknown decision D9'],
    });
    assert.deepEqual(commands, ['pnpm format:check']);
    assert.deepEqual(checks[0], {
      name: 'spec edits',
      errors: ['chip: unknown decision D9'],
    });
  });

  it('checks an article update against the default branch, then runs every gate', async () => {
    const commands = [];
    await verifyBranch({
      skill: 'refresh',
      branch: 'refresh/an-article',
      run: (command) => {
        commands.push(command);
        return { status: 0, output: '' };
      },
    });
    assert.match(commands[0], /check-update\.js --article 'an-article'$/);
    assert.deepEqual(commands.slice(1), project.commands.verify);
  });

  it('refuses a tidy handoff from another prefix', () => {
    assert.ok(
      checkHandoff(
        { ...HANDOFF, skill: 'tidy', branch: 'spec/chip' },
        current,
      ).some((error) => /tidy\/ branch/.test(error)),
    );
  });

  it('reports a failing command with its output', async () => {
    const [check] = await verifyBranch({
      skill: 'sync-tokens',
      branch: 'tokens/sync-1',
      run: failing,
    });
    assert.match(check.errors[0], /failed:\nboom/);
  });

  it('refuses a build without gates and a passing review on this code', async () => {
    const checks = await verifyBranch({
      skill: 'implement',
      branch: 'implement/zz-no-such-build',
    });
    assert.deepEqual(
      checks.map(({ errors }) => errors.length > 0),
      [true, true],
    );
  });
});

describe('the PR body', () => {
  const template =
    "## ✨ What's Changed?\n\n_List it._\n\n## 💡 Context & Background\n\n_Why._\n\n## 🎨 Figma\n\n_Link._\n";

  it('fills template sections by heading, drops empty ones and appends the rest', () => {
    const body = renderBody({
      template,
      body: {
        Decisions: '- D1',
        "What's changed": 'A spec.',
        'Context and background': 'Because.',
      },
      footer: 'Generated.',
    });
    assert.equal(
      body,
      "## ✨ What's Changed?\n\nA spec.\n\n## Decisions\n\n- D1\n\n## Context and background\n\nBecause.\n\nGenerated.\n",
    );
  });

  it('matches headings regardless of emoji, case and punctuation', () => {
    const body = renderBody({
      template,
      body: { 'context & background': 'Why.' },
    });
    assert.match(body, /^## 💡 Context & Background\n\nWhy\.\n$/);
  });
});

describe('the commands', () => {
  it('quotes a title so the shell sees it whole', () => {
    assert.equal(shellQuote("it's"), `'it'\\''s'`);
  });

  it('builds the push and the PR, with --draft only for drafts', () => {
    const [push, pr] = buildCommands({
      gh: 'gh',
      branch: 'spec/chip',
      base: 'main',
      title: 'T',
      draft: false,
      bodyPath: 'b.md',
    });
    assert.equal(push, 'git push -u origin spec/chip');
    assert.equal(
      pr,
      "gh pr create --base main --head spec/chip --title 'T' --body-file b.md",
    );
    assert.match(
      buildCommands({
        gh: 'gh',
        branch: 'b',
        base: 'main',
        title: 'T',
        draft: true,
        bodyPath: 'b.md',
      })[1],
      / --draft$/,
    );
  });
});

describe('a PR that is already open', () => {
  const options = {
    gh: 'gh',
    branch: 'spec/chip',
    base: 'main',
    title: 'T',
    draft: true,
    bodyPath: 'b.md',
  };
  const first = { title: 'T1', body: 'One\n\nTwo\n' };
  const next = { title: 'T2', body: 'Three\n' };

  it('finds this branch’s PR, not a fork’s', () => {
    const commands = [];
    const own = { number: 5, isCrossRepository: false };
    const found = findOpenPr({
      ...options,
      run: (command) => (
        commands.push(command),
        {
          status: 0,
          output: JSON.stringify([{ number: 4, isCrossRepository: true }, own]),
        }
      ),
    });
    assert.deepEqual(found, { pr: own, warning: null });
    assert.match(commands[0], /--head 'spec\/chip' --base 'main'/);
    assert.deepEqual(
      findOpenPr({ ...options, run: () => ({ status: 0, output: '[]' }) }),
      { pr: null, warning: null },
    );
  });

  it('warns when GitHub can’t be asked', () => {
    const { pr, warning } = findOpenPr({
      ...options,
      run: () => ({ status: 1, output: 'no network' }),
    });
    assert.equal(pr, null);
    assert.match(warning ?? '', /no network/);
  });

  it('updates only what /pr wrote, and keeps a person’s edits', () => {
    assert.deepEqual(
      planUpdate({
        open: { title: 'T1', body: 'One\r\n\r\nTwo' },
        next,
        rendered: [first],
      }),
      { update: ['title', 'body'], keep: [] },
    );
    assert.deepEqual(
      planUpdate({
        open: { title: 'T1', body: 'Edited' },
        next,
        rendered: [first],
      }),
      { update: ['title'], keep: ['body'] },
    );
    assert.deepEqual(planUpdate({ open: next, next, rendered: [] }), {
      update: [],
      keep: [],
    });
  });

  it('is pushed to and edited, never opened again', () => {
    assert.deepEqual(
      buildCommands({
        ...options,
        existing: { number: 5, update: ['title', 'body'] },
      }),
      [
        'git push -u origin spec/chip',
        "gh pr edit 5 --title 'T' --body-file b.md",
      ],
    );
    assert.deepEqual(
      buildCommands({ ...options, existing: { number: 5, update: [] } }),
      ['git push -u origin spec/chip'],
    );
  });
});

describe('telling a push or a PR from a mention of one', () => {
  for (const command of [
    'grep -n "pr edit\\|pr create" -r .claude/skills; gh pr view 321',
    "rg 'git push' docs | head",
    "python3 - <<'EOF'\np='notes.md'\ns=open(p).read()\ns+=\"prints `gh pr create` even when it's open\"\nopen(p,'w').write(s)\nEOF",
    "cat >> notes.md <<'EOF'\ngit push failed\nEOF",
    `git commit -m "$(cat <<'EOF'\nfix: stop "gh pr create"\n\nIt's printed (twice).\nEOF\n)"`,
    'git commit -m "fix: don\'t print \\`gh pr create\\` twice"',
    'git stash push -m wip',
    'ls # then git push',
  ]) {
    it(`mentions: ${command.split('\n')[0]}`, () => {
      assert.equal(isOutbound(command), false);
    });
  }

  for (const command of [
    'git push',
    'git -C ../other push',
    'CI=1 git push',
    'time git push',
    'cd ../other && git push -u origin x',
    'if git push; then echo done; fi',
    '(git push)',
    'echo "$(git push)"',
    'url=$(gh pr create --fill)',
    'echo `git push`',
    "bash -c 'git push'",
    "eval 'gh pr create --fill'",
    "bash <<'EOF'\ngit push\nEOF",
    "cat <<'EOF' | sh\ngit push\nEOF",
    "cat <<'EOF'\nnote\nEOF\ngit push",
    'cat <<EOF\n$(git push)\nEOF',
    "node -e \"require('child_process').execSync('git push')\"",
    'git "push"',
    'echo "unclosed git push',
    'echo "5\\" x" && git push && echo "6\\" y"',
  ]) {
    it(`runs: ${command.split('\n').join(' ⏎ ')}`, () => {
      assert.equal(isOutbound(command), true);
    });
  }
});

describe('the guard', () => {
  const commands = buildCommands({
    gh: 'gh',
    branch: 'spec/chip',
    base: 'main',
    title: 'T',
    draft: false,
    bodyPath: 'b.md',
  });
  const ready = { branch: 'spec/chip', head: HEAD, commands };
  const guard = (command, overrides = {}) =>
    decideGuard({
      command,
      ready,
      branch: 'spec/chip',
      head: HEAD,
      ...overrides,
    })?.decision ?? 'allow';

  it('lets anything but a push or a PR through', () => {
    assert.equal(guard('git status', { ready: null }), 'allow');
    assert.equal(guard('pnpm turbo run lint', { ready: null }), 'allow');
  });

  it('allows exactly the printed commands on the verified commit', () => {
    assert.equal(guard(commands[0]), 'allow');
    assert.equal(guard(` ${commands[1]} `), 'allow');
  });

  it('denies a push or PR before prepare, after a move, or with other words', () => {
    assert.equal(guard(commands[0], { ready: null }), 'deny');
    assert.equal(guard(commands[0], { head: 'b'.repeat(40) }), 'deny');
    assert.equal(guard(commands[0], { branch: 'spec/tag' }), 'deny');
    assert.equal(guard('git push --force -u origin spec/chip'), 'deny');
    assert.equal(guard(`${commands[1]} --draft`), 'deny');
    assert.equal(guard(`git status && ${commands[0]}`), 'deny');
    assert.equal(guard('/opt/homebrew/bin/gh pr create --fill'), 'deny');
  });
});

describe('the guard, as Claude Code runs it', () => {
  const HOOK = fileURLToPath(new URL('pr-hooks.js', import.meta.url));
  let repo;
  const git = (...args) =>
    spawnSync('git', args, { cwd: repo, encoding: 'utf8' }).stdout.trim();
  before(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), 'dy-pr-')));
    git('init', '--quiet', '-b', 'spec/chip');
    git(
      '-c',
      'user.email=a@b',
      '-c',
      'user.name=A',
      'commit',
      '--quiet',
      '--allow-empty',
      '-m',
      'x',
    );
  });
  after(() => rmSync(repo, { recursive: true, force: true }));

  const run = (command) =>
    spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({
        cwd: repo,
        tool_name: 'Bash',
        tool_input: { command },
      }),
      encoding: 'utf8',
    }).stdout;

  it('denies a push with nothing verified', () => {
    assert.equal(
      JSON.parse(run('git push -u origin spec/chip')).hookSpecificOutput
        .permissionDecision,
      'deny',
    );
  });

  it('allows the verified push and stays silent on other commands', () => {
    const path = join(repo, readyPath('spec/chip'));
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(
      path,
      JSON.stringify({
        branch: 'spec/chip',
        head: git('rev-parse', 'HEAD'),
        commands: ['git push -u origin spec/chip'],
      }),
    );
    assert.equal(run('git push -u origin spec/chip'), '');
    assert.equal(run('ls'), '');
    assert.equal(run('grep -rn "gh pr create" .claude'), '');
    assert.match(readFileSync(path, 'utf8'), /spec\/chip/);
  });

  it('fails closed on unreadable input', () => {
    const { stdout } = spawnSync(process.execPath, [HOOK], {
      input: '{nope',
      encoding: 'utf8',
    });
    assert.equal(
      JSON.parse(stdout).hookSpecificOutput.permissionDecision,
      'deny',
    );
  });
});

const LOG = project.paths.evalsLog;

/**
 * A fake git over a list of commits, newest first, each with its files.
 *
 * @param {{ sha: string, files: string[], parents?: number }[]} commits
 */
function fakeGit(commits) {
  const calls = [];
  const runGit = (args) => {
    calls.push(args);
    const [command] = args;
    const sha = args.at(-1);
    const index = commits.findIndex((commit) => commit.sha === sha);
    if (command === 'rev-parse' && sha === 'HEAD') {
      return { ok: true, output: commits[0].sha };
    }
    if (command === 'rev-parse') {
      return {
        ok: true,
        output:
          commits[commits.findIndex((commit) => `${commit.sha}^` === sha) + 1]
            .sha,
      };
    }
    if (command === 'diff-tree') {
      return { ok: true, output: commits[index].files.join('\n') };
    }
    if (command === 'rev-list') {
      const parents = commits[index].parents ?? 1;
      return { ok: true, output: [sha, ...Array(parents).fill('p')].join(' ') };
    }
    return { ok: true, output: '' };
  };
  return { runGit, calls };
}

describe('the conformance record', () => {
  it('is a commit that touches only the log, and never a merge', () => {
    assert.ok(isLogOnlyCommit({ files: [`${LOG}/a.json`], parents: 1 }));
    assert.ok(
      !isLogOnlyCommit({ files: [`${LOG}/a.json`, 'README.md'], parents: 1 }),
    );
    assert.ok(!isLogOnlyCommit({ files: [`${LOG}/a.json`], parents: 2 }));
    assert.ok(!isLogOnlyCommit({ files: [], parents: 1 }));
  });

  it('finds the work below the records /pr committed', () => {
    const { runGit } = fakeGit([
      { sha: 'c3', files: [`${LOG}/b.json`] },
      { sha: 'c2', files: [`${LOG}/a.json`] },
      { sha: 'c1', files: ['apps/portfolio/page.tsx'] },
    ]);
    assert.deepEqual(findWorkCommit({ runGit }), {
      work: 'c1',
      logCommits: ['c3', 'c2'],
    });
    assert.deepEqual(
      findWorkCommit({
        runGit: fakeGit([{ sha: 'c1', files: ['a.ts'] }]).runGit,
      }),
      { work: 'c1', logCommits: [] },
    );
  });

  it('commits one record, replacing only the branch’s earlier /pr records', () => {
    const { calls } = fakeGit([]);
    let scored = '';
    const runGit = (args) => {
      calls.push(args);
      return args[0] === 'diff'
        ? {
            ok: true,
            output: `${LOG}/old.json\n${LOG}/baseline.json\n${LOG}/new.json`,
          }
        : { ok: true, output: '' };
    };
    const logged = logConformance({
      branch: 'feat/thing',
      base: 'main',
      skill: null,
      run: (command) => {
        scored = command;
        return { status: 0, output: `report\nLOGGED: ${LOG}/new.json\n` };
      },
      runGit,
      readKind: (file) => (file.endsWith('baseline.json') ? 'manual' : 'pr'),
    });

    assert.match(scored, / --log --source pr --branch 'feat\/thing'$/);
    assert.deepEqual(logged, {
      file: `${LOG}/new.json`,
      removed: [`${LOG}/old.json`],
      warning: null,
    });
    assert.deepEqual(
      calls.map((args) => args[0]),
      ['ls-tree', 'diff', 'rm', 'add', 'commit'],
    );
    assert.deepEqual(calls.at(-1)?.slice(-3), [
      '--',
      `${LOG}/new.json`,
      `${LOG}/old.json`,
    ]);
  });

  it('dates a spec’s last approval from the base, in UTC', () => {
    const runGit = (args) => ({
      ok: true,
      output: args.includes('apps/portfolio/specs/about.md')
        ? '2026-12-10T09:14:48+02:00'
        : '',
    });
    assert.equal(
      lastApproved({
        spec: 'apps/portfolio/specs/about.md',
        base: 'main',
        runGit,
      }),
      '2026-12-10T07:14:48.000Z',
    );
    assert.equal(
      lastApproved({
        spec: 'apps/portfolio/specs/new.md',
        base: 'main',
        runGit,
      }),
      null,
    );
  });

  it('adds no build to a spec branch with no recorded reviews', () => {
    let scored = '';
    logConformance({
      branch: 'spec/never-reviewed',
      base: 'main',
      skill: null,
      run: (command) => {
        scored = command;
        return { status: 1, output: '' };
      },
      runGit: () => ({ ok: true, output: '' }),
    });
    assert.doesNotMatch(scored, /--build-file/);
  });

  it('adds the skill runs’ usage when the branch has one', () => {
    let scored = '';
    logConformance({
      branch: 'feat/thing',
      base: 'main',
      skill: null,
      run: (command) => {
        scored = command;
        return { status: 1, output: '' };
      },
      runGit: () => ({ ok: true, output: '' }),
      hasFile: (path) => path.endsWith('usage.json'),
    });
    assert.match(
      scored,
      / --usage-file 'node_modules\/\.cache\/skills\/feat\/thing\/usage\.json'$/,
    );
  });

  it('warns and commits nothing when scoring fails', () => {
    const { runGit, calls } = fakeGit([]);
    const logged = logConformance({
      branch: 'feat/thing',
      base: 'main',
      skill: null,
      run: () => ({ status: 1, output: 'dy-score: boom' }),
      runGit,
    });
    assert.equal(logged.file, null);
    assert.match(logged.warning ?? '', /boom/);
    assert.deepEqual(
      calls.map((args) => args[0]),
      ['ls-tree'],
    );
  });

  it('reuses the base’s newest record that is on disk', () => {
    let scored = '';
    logConformance({
      branch: 'feat/thing',
      base: 'main',
      skill: null,
      run: (command) => {
        scored = command;
        return { status: 1, output: '' };
      },
      runGit: (args) => ({
        ok: true,
        output:
          args[0] === 'ls-tree'
            ? `${LOG}/2026-12-01.json\n${LOG}/2026-12-03.json\n${LOG}/2026-12-02.json\n${LOG}/README.md`
            : '',
      }),
      hasFile: (path) => !path.endsWith('2026-12-03.json'),
    });
    assert.match(scored, new RegExp(` --reuse '${LOG}/2026-12-02\\.json'$`));
  });
});
