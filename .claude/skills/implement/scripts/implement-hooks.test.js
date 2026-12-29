import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, it } from 'node:test';

import {
  checkEditedFile,
  decideTool,
  isExpectedCommand,
  parseImplementPrompt,
} from './implement-hooks.js';
import {
  readReport,
  readReportFromTranscript,
} from '../../_shared/scripts/check-review.js';
import { parseCommand } from '../../_shared/scripts/shell.js';
import {
  classifyPath,
  componentHome,
  toComponentFolderKey,
  treeHash,
} from '../../_shared/scripts/verification.js';

const HOOKS = resolve(
  dirname(fileURLToPath(import.meta.url)),
  'implement-hooks.js',
);
const REPO_ROOT = resolve(dirname(HOOKS), '../../../..');

// The hooks resolve paths from the repo root, where they always run, so the
// tests do too, wherever they're started from (an editor runs a test file
// from its own folder).
process.chdir(REPO_ROOT);

describe('what a build may touch', () => {
  for (const [path, expected] of [
    ['packages/react/src/components/Chip/Chip.tsx', 'allow'],
    ['packages/react/src/components/index.ts', 'allow'],
    ['packages/react/src/index.ts', 'allow'],
    ['brain/standards/props.md', 'ask'],
    ['packages/react/src/types/common.ts', 'ask'],
    ['packages/react/src/components/Other/Other.tsx', 'deny'],
    ['packages/react/src/internal/utils/cx/cx.ts', 'deny'],
    ['packages/react/specs/chip/chip.md', 'ask'],
    ['packages/react/specs/other/other.md', 'deny'],
    ['Packages/React/Specs/chip.md', 'deny'],
    ['packages/react/specs/chip/chip.facts.json', 'deny'],
    ['packages/tokens/src/color.json', 'deny'],
    ['packages/configs/eslint/index.js', 'deny'],
    ['packages/react/package.json', 'deny'],
    ['package.json', 'deny'],
    ['pnpm-lock.yaml', 'deny'],
    ['turbo.json', 'deny'],
    ['AGENTS.md', 'deny'],
    ['.claude/skills/implement/SKILL.md', 'deny'],
    ['.claude/settings.json', 'deny'],
    ['node_modules/.cache/implement/chip/gates.json', 'deny'],
    ['node_modules/.cache/skills/implement/chip/body.md', 'allow'],
    ['node_modules/.cache/skills/implement/chip/handoff.json', 'deny'],
    ['node_modules/.cache/skills/implement/other/body.md', 'deny'],
    ['apps/portfolio/page.tsx', 'deny'],
  ]) {
    it(`${expected}: ${path}`, () => {
      assert.equal(classifyPath(path, 'chip'), expected);
    });
  }

  // A kebab-case spec name builds into its PascalCase folder (FS-03).
  for (const [path, expected] of [
    ['packages/react/src/components/IconButton/IconButton.tsx', 'allow'],
    ['packages/react/src/components/IconButton/useIconButton.ts', 'allow'],
    ['packages/react/src/components/Icon/Icon.tsx', 'deny'],
    ['packages/react/src/components/Button/Button.tsx', 'deny'],
    ['packages/react/specs/icon-button/icon-button.md', 'ask'],
    ['packages/react/specs/icon-button/icon-button.facts.json', 'deny'],
    ['node_modules/.cache/skills/implement/icon-button/body.md', 'allow'],
  ]) {
    it(`${expected} for icon-button: ${path}`, () => {
      assert.equal(classifyPath(path, 'icon-button'), expected);
    });
  }
});

describe('what an internal build may touch', () => {
  const cwd = process.cwd();
  let directory;

  before(() => {
    directory = realpathSync(mkdtempSync(join(tmpdir(), 'dy-internal-')));
    for (const [name, frontMatter] of [
      ['chip', 'component: Chip\ninternal: true'],
      ['tag', 'component: Tag'],
    ]) {
      const folder = join(directory, 'packages/react/specs', name);
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, `${name}.md`), `---\n${frontMatter}\n---\n`);
    }
    process.chdir(directory);
  });
  after(() => {
    process.chdir(cwd);
    rmSync(directory, { recursive: true, force: true });
  });

  for (const [path, expected] of [
    ['packages/react/src/internal/components/Chip/Chip.tsx', 'allow'],
    ['packages/react/src/internal/components/index.ts', 'allow'],
    ['packages/react/specs/chip/chip.md', 'ask'],
    ['packages/react/src/types/common.ts', 'ask'],
    ['packages/react/src/internal/components/Other/Other.tsx', 'deny'],
    ['packages/react/src/internal/utils/cx/cx.ts', 'deny'],
    ['packages/react/src/components/Chip/Chip.tsx', 'deny'],
    ['packages/react/src/components/index.ts', 'deny'],
    ['packages/react/src/index.ts', 'deny'],
  ]) {
    it(`${expected}: ${path}`, () => {
      assert.equal(classifyPath(path, 'chip'), expected);
    });
  }

  it('gives a public component no internal folder', () => {
    assert.equal(componentHome('tag').isInternal, false);
    assert.equal(
      classifyPath('packages/react/src/internal/components/Tag/Tag.tsx', 'tag'),
      'deny',
    );
    assert.equal(
      classifyPath('packages/react/src/internal/components/index.ts', 'tag'),
      'deny',
    );
  });
});

describe('component folder keys', () => {
  for (const [name, key] of [
    ['icon-button', 'iconbutton'],
    ['IconButton', 'iconbutton'],
    ['chip', 'chip'],
    ['Chip', 'chip'],
  ]) {
    it(`${name} → ${key}`, () => {
      assert.equal(toComponentFolderKey(name), key);
    });
  }
});

describe('shell commands', () => {
  const expected = (command) => {
    const { commands, isUnsafe } = parseCommand(command);
    return (
      !isUnsafe && commands.every((tokens) => isExpectedCommand(tokens, 'chip'))
    );
  };

  for (const command of [
    'git status --short',
    'git add packages/react/src/components/Chip && git commit -m "a; b > c"',
    'git switch -c implement/chip',
    'git push -u origin implement/chip',
    'pnpm turbo run lint check-types build test --ui=stream',
    'pnpm format:check 2>&1 | tail -3',
    'pnpm --filter @dy/tokens build',
    'pnpm --filter @dy/react test',
    'pnpm exec prettier --write packages/react/src/components/Chip/Chip.tsx',
    'node .claude/skills/implement/scripts/run-gates.js --component chip',
    'node --test .claude/skills/implement/scripts/*.test.js',
    'node .claude/skills/pr/scripts/prepare-pr.js --footer "attribution"',
    'grep -n token packages/react/specs/chip/chip.md > /dev/null',
    '/opt/homebrew/bin/gh pr create --draft --title a',
    "gh pr edit 5 --title 'a' --body-file node_modules/.cache/skills/implement/chip/pr-body.md",
    'sed -n 1,40p packages/react/specs/chip/chip.md',
    "sed -n '10p;$p' packages/react/specs/chip/chip.md",
    'grep -n token packages/react/specs/chip/chip.md | sed -n 1,5p',
    'git grep -n --dy-color packages/react/specs',
    'git stash list',
    'git stash show -p',
    'git blame packages/react/specs/chip/chip.md',
    'echo done',
    'rg token packages/react/specs | wc -l',
    'jq .tokens packages/tokens/dist/manifest.json',
    'pnpm --filter @dy/react lint',
    'pnpm --filter @dy/react check-types',
    'pnpm exec prettier --write packages/react/specs/chip/chip.md',
    'pnpm exec prettier --check packages/react/specs/button/button.md',
  ]) {
    it(`expects: ${command}`, () => {
      assert.equal(expected(command), true);
    });
  }

  for (const command of [
    'echo hacked > packages/react/specs/chip/chip.md',
    'cat a.md >> b.md',
    'sed -i "" s/a/b/ a.md',
    'cp a.md b.md',
    'rm -rf packages',
    'tee a.md',
    'node -e "1"',
    'node ../outside.js',
    'node .claude/skills/other/scripts/a.js',
    'python3 -c "1"',
    'sh -c "ls"',
    'FOO=1 git status',
    'ls $(rm a.md)',
    'ls `rm a.md`',
    'git status; rm a.md',
    'git status && rm a.md',
    'git status | tee a.md',
    'git commit -F - <<EOF',
    'git -C other status',
    'git checkout main',
    'git switch main',
    'git reset --hard',
    'git stash',
    'git stash pop',
    'git grep -O vim token',
    'git diff --output=a.md',
    'sed -n "1p;w out.md" a.md',
    'sed -n 1p -i a.md',
    'sed s/a/b/ a.md',
    'echo hacked >> packages/react/specs/chip/chip.md',
    'git push origin main',
    'git push -u origin implement/other',
    'pnpm add left-pad',
    'pnpm format',
    'pnpm exec prettier --write packages/react/specs/other/other.md',
    'pnpm exec prettier --write packages/react/specs/chip/chip.facts.json',
    'pnpm exec prettier --write',
    'pnpm --filter @dy/react add left-pad',
    'pnpm --filter @dy/tokens lint',
    'find . -delete',
    'find . -exec rm {} ;',
    'gh pr ready',
    'gh pr edit 5 --title a',
    'gh pr edit 5 --body-file notes.md',
    'gh pr merge',
    'gh api repos',
  ]) {
    it(`doesn't expect: ${command}`, () => {
      assert.equal(expected(command), false);
    });
  }
});

describe('hook decisions', () => {
  const root = '/repo';
  const decide = (tool, input, overrides = {}) =>
    decideTool({
      tool,
      input,
      component: 'chip',
      mode: 'default',
      root,
      cwd: root,
      run: { staging: false },
      isReadyForPullRequest: () => true,
      findReviewerProblem: () => null,
      ...overrides,
    });

  it('finds a report handed back through a tool, or sent as text', () => {
    const toTranscript = (...content) =>
      JSON.stringify({ type: 'assistant', message: { content } });
    const report = 'REVIEWED: abc\n\nVERDICT: FAIL';

    assert.equal(
      readReportFromTranscript(
        [
          'not json',
          toTranscript({ type: 'text', text: 'VERDICT: PASS' }),
          toTranscript({
            type: 'tool_use',
            name: 'SubagentHandback',
            input: { message: report },
          }),
          JSON.stringify({ type: 'user', message: { content: [] } }),
        ].join('\n'),
      ),
      report,
    );
    assert.equal(
      readReportFromTranscript(toTranscript({ type: 'text', text: report })),
      report,
    );
    assert.equal(
      readReportFromTranscript(
        toTranscript({ type: 'text', text: 'Reading.' }),
      ),
      null,
    );
  });

  describe('reading the report', () => {
    const report = 'REVIEWED: abc\n\nVERDICT: FAIL';
    const toEntry = (part) =>
      JSON.stringify({ type: 'assistant', message: { content: [part] } });
    let directory;
    let reviewerTranscript;
    let authorTranscript;

    before(() => {
      directory = mkdtempSync(join(tmpdir(), 'dy-build-report-'));
      reviewerTranscript = join(directory, 'reviewer.jsonl');
      authorTranscript = join(directory, 'author.jsonl');
      writeFileSync(
        reviewerTranscript,
        toEntry({
          type: 'tool_use',
          name: 'SubagentHandback',
          input: { message: report },
        }),
      );
      writeFileSync(
        authorTranscript,
        toEntry({ type: 'text', text: 'VERDICT: PASS' }),
      );
    });

    after(() => {
      rmSync(directory, { recursive: true, force: true });
    });

    it('reads a handback from the input Claude Code really sends', () => {
      assert.equal(
        readReport({ agent_transcript_path: reviewerTranscript }),
        report,
      );
    });

    it("prefers the reviewer's transcript over its closing text", () => {
      assert.equal(
        readReport({
          agent_transcript_path: reviewerTranscript,
          last_assistant_message: 'All done.',
        }),
        report,
      );
    });

    it('falls back to the final message when the transcript has no report', () => {
      assert.equal(
        readReport({
          agent_transcript_path: join(directory, 'missing.jsonl'),
          last_assistant_message: report,
        }),
        report,
      );
    });

    it("never takes a report from the author's own transcript", () => {
      assert.equal(readReport({ transcript_path: authorTranscript }), null);
    });
  });

  it('asks a person before leaving for a branch, without reading its name as a path', () => {
    assert.equal(
      decide('Bash', { command: 'git switch feat/build-skill' }).decision,
      'ask',
    );
    assert.equal(
      decide('Bash', { command: 'git checkout packages/configs' }).decision,
      'deny',
    );
  });

  it('allows the component and leaves files outside the repo alone', () => {
    assert.equal(
      decide('Write', {
        file_path: '/repo/packages/react/src/components/Chip/Chip.tsx',
      }).decision,
      'allow',
    );
    assert.equal(decide('Write', { file_path: '/tmp/a' }).decision, 'pass');
  });

  it('allows any edit to the build’s own spec, but not to a shared rule', () => {
    // Merging the build PR approves an amendment, so neither kind prompts.
    assert.equal(
      decide('Edit', { file_path: '/repo/packages/react/specs/chip/chip.md' })
        .decision,
      'allow',
    );
    assert.equal(
      decide('Edit', { file_path: '/repo/brain/standards/props.md' }).decision,
      'ask',
    );
  });

  it('asks a person about a shared rule', () => {
    const { decision, reason } = decide('Edit', {
      file_path: '/repo/brain/standards/props.md',
    });
    assert.equal(decision, 'ask');
    assert.match(reason, /shared rule/);
  });

  it('denies a shared rule in any mode that may not ask a person', () => {
    for (const mode of [
      'bypassPermissions',
      'acceptEdits',
      'dontAsk',
      'plan',
    ]) {
      const { decision } = decide(
        'Edit',
        { file_path: '/repo/brain/standards/props.md' },
        { mode },
      );
      assert.equal(decision, 'deny', mode);
    }
    assert.equal(
      decide(
        'Edit',
        { file_path: '/repo/brain/standards/props.md' },
        { mode: 'auto' },
      ).decision,
      'ask',
    );
  });

  it('denies a write to a protected file, however it is addressed', () => {
    for (const file_path of [
      '/repo/packages/react/specs/chip/chip.facts.json',
      'packages/react/specs/chip/chip.facts.json',
      '/repo/packages/react/src/../specs/chip/chip.facts.json',
      '/repo/node_modules/.cache/implement/chip/gates.json',
    ]) {
      assert.equal(decide('Edit', { file_path }).decision, 'deny', file_path);
    }
    assert.equal(
      decide('NotebookEdit', { notebook_path: '/repo/AGENTS.md' }).decision,
      'deny',
    );
  });

  it('only lets the read-only reviewer start as a subagent', () => {
    assert.equal(
      decide('Agent', { subagent_type: 'component-reviewer' }).decision,
      'allow',
    );
    for (const subagent_type of ['general-purpose', 'claude', undefined]) {
      assert.equal(decide('Agent', { subagent_type }).decision, 'deny');
    }
    assert.equal(decide('Task', {}).decision, 'deny');
  });

  // Home's section spec is a page spec on disk, so it stands for any page.
  it('lets a page build start only the pattern reviewer', () => {
    const page = { component: 'home-sections' };
    assert.equal(
      decide('Agent', { subagent_type: 'pattern-reviewer' }, page).decision,
      'allow',
    );
    assert.equal(
      decide('Agent', { subagent_type: 'component-reviewer' }, page).decision,
      'deny',
    );
    assert.equal(
      decide('Agent', { subagent_type: 'pattern-reviewer' }).decision,
      'deny',
    );
  });

  it('refuses a reviewer the review gate rejects, and never resumes one', () => {
    const refused = decide(
      'Agent',
      { subagent_type: 'component-reviewer' },
      { findReviewerProblem: () => 'Not cold.' },
    );
    assert.equal(refused.decision, 'deny');
    assert.equal(refused.reason, 'Not cold.');
    assert.equal(decide('SendMessage', { to: 'reviewer' }).decision, 'deny');
  });

  it('asks a person before resetting the review rounds', () => {
    const command =
      'node .claude/skills/implement/scripts/check-review.js --component chip --reset';
    assert.equal(decide('Bash', { command }).decision, 'ask');
    assert.equal(
      decide('Bash', { command }, { mode: 'bypassPermissions' }).decision,
      'deny',
    );
    assert.equal(
      decide('Bash', {
        command:
          'node .claude/skills/implement/scripts/check-review.js --component chip',
      }).decision,
      'allow',
    );
    assert.notEqual(
      decide('Bash', { command: `git status && ${command}` }).decision,
      'allow',
    );
    const piped = decide('Bash', { command: `${command} 2>&1 | tail -5` });
    assert.equal(piped.decision, 'deny');
    assert.match(piped.reason, /on its own/);
  });

  it('reads the component from the approver’s /implement prompt', () => {
    assert.equal(parseImplementPrompt('/implement navigation'), 'navigation');
    assert.equal(
      parseImplementPrompt('/implement icon-button --step'),
      'icon-button',
    );
    assert.equal(
      parseImplementPrompt(
        '<command-message>implement</command-message>\n<command-name>/implement</command-name>\n<command-args>navigation</command-args>',
      ),
      'navigation',
    );
    for (const prompt of [
      'Please run /implement navigation',
      '/implementation notes',
      '/implement',
      '/pr',
      undefined,
    ]) {
      assert.equal(parseImplementPrompt(prompt), null);
    }
  });

  it('runs an unexpected command that stays inside the build without a prompt', () => {
    for (const command of [
      "awk '{ print }' packages/react/specs/chip/chip.md",
      'sort packages/react/specs/chip/chip.md',
      'grep -c token $(ls packages/react/specs/chip/chip.md)',
      'for run in 1 2; do pnpm --filter @dy/storybook test Chip; done',
      "python3 - <<'EOF'\nimport pathlib\np = pathlib.Path('packages/react/src/components/Chip/Chip.tsx')\np.write_text(p.read_text().replace('a', 'b'))\nEOF",
      'pnpm exec prettier --write packages/react/src/components/Chip',
      'rm packages/react/src/components/Chip/Chip.old.tsx',
    ]) {
      assert.equal(decide('Bash', { command }).decision, 'allow', command);
    }
  });

  it('runs the repo’s own tools and brings the branch up to date without a prompt', () => {
    for (const command of [
      'pnpm exec eslint packages/react/src/components/Chip',
      'pnpm exec tsc --noEmit -p packages/react',
      'pnpm exec vitest run Chip',
      'pnpm --filter @dy/react check-types',
      'pnpm --filter portfolio start',
      'pnpm turbo run lint check-types build test --force',
      'pnpm test',
      'git fetch origin main',
      'git merge origin/main --no-edit',
      'git merge main',
      'git stash',
      'git stash pop',
    ]) {
      assert.equal(decide('Bash', { command }).decision, 'allow', command);
    }
  });

  it('resolves a page build’s paths from the working directory, folders included', () => {
    const page = (command, cwd = root) =>
      decide('Bash', { command }, { component: 'accessibility', cwd }).decision;
    assert.equal(
      page('pnpm exec prettier --write apps/portfolio/app'),
      'allow',
    );
    assert.equal(
      page('pnpm exec prettier --write app', join(root, 'apps/portfolio')),
      'allow',
    );
    assert.equal(
      page('ls app 2>/dev/null', join(root, 'apps/portfolio')),
      'allow',
    );
  });

  it('leaves work in another checkout to the normal permission flow', () => {
    assert.equal(
      decide('Bash', {
        command: `cd ${join(root, '..', 'other-worktree')} && git push -u origin fix/x`,
      }).decision,
      'pass',
    );
    assert.equal(
      decide('Bash', { command: 'cd packages && git push origin fix/x' })
        .decision,
      'ask',
    );
  });

  it('asks before what is hard to undo, reaches outside, adds a dependency or hides a command', () => {
    for (const command of [
      'git reset --hard',
      'git clean -fd',
      'git stash drop',
      'git merge feat/other',
      'git rebase main',
      'git push origin feat/other',
      'gh issue create --title x',
      'npx some-tool',
      'pnpm install',
      'pnpm --filter portfolio add left-pad',
      'pnpm dlx some-tool',
      'curl https://example.com',
      'bash -c "git push origin main"',
      'echo $(git push origin feat/other)',
      'ls | xargs rm',
    ]) {
      assert.equal(decide('Bash', { command }).decision, 'ask', command);
      assert.equal(
        decide('Bash', { command }, { mode: 'bypassPermissions' }).decision,
        'deny',
        command,
      );
    }
  });

  it('runs a script that names a protected path, asks about one naming the build records, and denies a direct write', () => {
    // The scope gate fails a stray write to the facts, so the hook needn't ask.
    assert.equal(
      decide('Bash', {
        command:
          "python3 - <<'EOF'\nimport pathlib\nprint(pathlib.Path('packages/react/specs/chip/chip.facts.json').read_text())\nEOF",
      }).decision,
      'allow',
    );
    // No gate checks the review rounds, so naming them asks.
    assert.equal(
      decide('Bash', {
        command:
          "python3 - <<'EOF'\nimport pathlib\npathlib.Path('node_modules/.cache/implement/chip/rounds.json').write_text('{}')\nEOF",
      }).decision,
      'ask',
    );
    assert.equal(
      decide('Bash', {
        command: 'echo $(rm packages/tokens/dist/manifest.json)',
      }).decision,
      'deny',
    );
  });

  it('denies a command that writes a protected path, through a redirect or a writer', () => {
    for (const command of [
      'cat a.md >> packages/react/specs/chip/chip.md',
      'git show main:a.md > packages/react/specs/chip/chip.md',
      'git restore packages/react/specs/chip/chip.md',
      'git stash push packages/react/specs/chip/chip.md',
      'pnpm exec eslint --fix packages/configs/eslint/index.js',
      'node build.js packages/tokens/dist/manifest.json',
    ]) {
      assert.equal(decide('Bash', { command }).decision, 'deny', command);
    }
  });

  it('asks about an unexpected command and denies one naming a protected path', () => {
    assert.equal(
      decide('Bash', { command: 'pnpm add left-pad' }).decision,
      'ask',
    );
    assert.equal(
      decide(
        'Bash',
        { command: 'pnpm add left-pad' },
        { mode: 'bypassPermissions' },
      ).decision,
      'deny',
    );
    for (const command of [
      'echo hacked > packages/react/specs/chip/chip.md',
      'rm packages/tokens/dist/manifest.json',
      'git checkout -- packages/configs/eslint/index.js',
      'sed -i "" s/a/b/ .claude/skills/implement/SKILL.md',
    ]) {
      assert.equal(decide('Bash', { command }).decision, 'deny', command);
    }
  });

  it('follows variables, cd, subshells and heredocs to where a write lands', () => {
    const chip = 'packages/react/src/components/Chip';
    for (const command of [
      `D=${chip}; mkdir -p $D; cat > $D/Chip.tsx <<'E'\n<a href="/b/c">x</a>\nE`,
      `export D=${chip}\ncp "${'${D}'}/Chip.tsx" /tmp/chip.bak`,
      'S=/private/tmp/work; pnpm lint > $S/lint.log',
      'pnpm lint > "$TMPDIR/lint.log"',
      `cd ${chip} && cat > Chip.types.ts <<E\nexport {};\nE`,
      `cd ${chip}; sed -i '' 's/a/b/' Chip.tsx`,
      `(cd packages/tokens; ls src); touch ${chip}/Chip.tsx`,
      'node -e \'require("./packages/react/specs/chip/chip.facts.json")\'',
      `# it's only a note\ntouch ${chip}/Chip.tsx`,
      'mkdir -p node_modules/.cache/skills/implement/chip',
      "python3 - <<'E'\nopen('node_modules/.cache/skills/implement/chip/body.md')\nE",
      'python3 -c "1"; cat node_modules/.cache/implement/chip/reviewer-prompt.txt',
    ]) {
      assert.equal(decide('Bash', { command }).decision, 'allow', command);
    }
    for (const command of [
      'D=packages/tokens/src; echo x > $D/color.json',
      'D=$(pwd); echo x > $D/packages/a.ts',
      'cd packages/tokens && echo x > src/color.json',
      'cd packages/tokens && rm src/color.json',
      '(rm packages/tokens/src/color.json)',
      'CI=1 rm packages/tokens/src/color.json',
      'A=$(rm packages/tokens/src/color.json)',
      'cat <<E\n$(rm packages/tokens/src/color.json)\nE',
      "cat <<'E'\ntext\nE\nrm packages/tokens/src/color.json",
      `(cd ${chip}); echo x > turbo.json/`,
    ]) {
      assert.equal(decide('Bash', { command }).decision, 'deny', command);
    }
    assert.equal(
      decide('Bash', { command: 'CI=1 pnpm install' }).decision,
      'ask',
    );
    assert.equal(
      decide(
        'Bash',
        { command: 'CI=1 git commit -m a' },
        { run: { staging: true } },
      ).decision,
      'deny',
    );
  });

  it('names the path a denied command would write', () => {
    assert.match(
      decide('Bash', { command: 'D=packages/tokens; rm $D/src/color.json' })
        .reason,
      /packages\/tokens\/src\/color\.json/,
    );
  });

  it("allows a build's scripts to name the spec they read", () => {
    assert.equal(
      decide('Bash', {
        command:
          'node .claude/skills/spec/scripts/check-spec.js --spec packages/react/specs/chip/chip.md',
      }).decision,
      'allow',
    );
  });

  it('only opens a draft PR, and only on code that passed the gates', () => {
    const create = 'gh pr create --draft --title a';
    assert.equal(decide('Bash', { command: create }).decision, 'allow');
    assert.equal(
      decide('Bash', { command: 'gh pr create --title a' }).decision,
      'deny',
    );
    const refused = decide(
      'Bash',
      { command: `/opt/homebrew/bin/${create}` },
      { isReadyForPullRequest: () => false },
    );
    assert.equal(refused.decision, 'deny');
    assert.match(refused.reason, /gates and the cold review must pass/);
  });

  it('writes nothing to the component or shared rules before preflight passes', () => {
    for (const file_path of [
      '/repo/packages/react/src/components/Chip/Chip.tsx',
      '/repo/brain/standards/props.md',
    ]) {
      const { decision, reason } = decide(
        'Write',
        { file_path },
        { run: null },
      );
      assert.equal(decision, 'deny');
      assert.match(reason, /preflight/);
    }
  });

  it('commits, pushes and opens nothing in a staging build', () => {
    for (const command of [
      'git commit -m a',
      'git add a.ts && git commit -m a',
      'git push -u origin implement/chip',
      'gh pr create --draft --title a',
      '/opt/homebrew/bin/gh pr create --draft --title a',
      'gh pr edit 5 --body-file node_modules/.cache/skills/implement/chip/pr-body.md',
    ]) {
      const { decision, reason } = decide(
        'Bash',
        { command },
        { run: { staging: true } },
      );
      assert.equal(decision, 'deny', command);
      assert.match(reason, /staging/);
    }
    assert.equal(
      decide(
        'Bash',
        { command: 'git status --short' },
        { run: { staging: true } },
      ).decision,
      'allow',
    );
    assert.equal(
      decide(
        'Write',
        { file_path: '/repo/packages/react/src/components/Chip/Chip.tsx' },
        { run: { staging: true } },
      ).decision,
      'allow',
    );
  });

  it('leaves tools it does not guard alone', () => {
    assert.equal(decide('Read', { file_path: '/repo/a' }).decision, 'pass');
  });
});

describe('the check after an edit', () => {
  const check = (file, source) =>
    checkEditedFile({
      file,
      source,
      expected: new Set(['--dy-color-a']),
      manifestTokens: { 'dy-color-a': {}, 'dy-color-b': {} },
    });

  it('accepts a token the spec lists, even if others are still to come', () => {
    assert.deepEqual(check('Chip.module.css', 'var(--dy-color-a)'), []);
  });

  it('rejects a real token the spec does not list', () => {
    assert.match(
      check('Chip.module.css', 'var(--dy-color-b)')[0],
      /isn't in the spec/,
    );
  });

  it('rejects an invented token, inline styles and bare suppressions', () => {
    assert.match(
      check('Chip.module.css', 'var(--dy-fake)')[0],
      /doesn't exist/,
    );
    assert.match(check('Chip.tsx', '<a style={{}} />')[0], /inline style/);
    assert.match(check('Chip.tsx', '// eslint-disable-next-line')[0], /GEN-01/);
  });

  it('lets a story show any real token, but not an invented one', () => {
    assert.deepEqual(check('Chip.stories.tsx', 'var(--dy-color-b)'), []);
    assert.match(
      check('Chip.stories.tsx', 'var(--dy-fake)')[0],
      /doesn't exist/,
    );
  });
});

describe('the hooks, as Claude Code runs them', () => {
  const COMPONENT = 'packages/react/src/components/Chip';
  const SPEC =
    '---\ncomponent: Chip\n---\n\n## Out of scope\n\n## Figma tokens\n\n| Layer | Property | When | Token | Source |\n| :-- | :-- | :-- | :-- | :-- |\n| root | fill | all | `--dy-color-text-default` | figma |\n';
  let repo;

  const git = (...args) => {
    const result = spawnSync('git', args, { cwd: repo, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  };
  const write = (file, content) => {
    mkdirSync(dirname(join(repo, file)), { recursive: true });
    writeFileSync(join(repo, file), content);
  };
  const runHook = (event, input, stdin) => {
    const result = spawnSync('node', [HOOKS, event], {
      cwd: repo,
      encoding: 'utf8',
      input:
        stdin ??
        JSON.stringify({ cwd: repo, permission_mode: 'default', ...input }),
    });
    return {
      status: result.status,
      output: result.stdout ? JSON.parse(result.stdout) : null,
      stderr: result.stderr,
    };
  };
  const inRepo = (callback) => {
    const previous = process.cwd();
    process.chdir(repo);
    try {
      return callback();
    } finally {
      process.chdir(previous);
    }
  };

  before(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), 'dy-implement-hooks-')));
    git('init', '--quiet', '-b', 'main');
    write('.gitignore', 'node_modules\n');
    write('packages/react/specs/chip/chip.md', SPEC);
    write(
      'packages/tokens/dist/manifest.json',
      '{"tokens":{"dy-color-text-default":{}}}',
    );
    write('packages/react/src/types/common.ts', 'export {};\n');
    // The real Stylelint and config, so the check after an edit lints for real.
    write(
      'packages/react/stylelint.config.mjs',
      readFileSync(resolve(REPO_ROOT, 'packages/react/stylelint.config.mjs')),
    );
    symlinkSync(
      resolve(REPO_ROOT, 'packages/react/node_modules'),
      join(repo, 'packages/react/node_modules'),
    );
    git('add', '-A');
    git(
      '-c',
      'user.name=fixture',
      '-c',
      'user.email=fixture@example.com',
      'commit',
      '--quiet',
      '--no-gpg-sign',
      '-m',
      'base',
    );
  });

  after(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it('does nothing outside a build branch', () => {
    const { status, output } = runHook('pre', {
      tool_name: 'Write',
      tool_input: {
        file_path: join(repo, 'packages/react/specs/chip/chip.md'),
      },
    });
    assert.equal(status, 0);
    assert.equal(output, null);
  });

  it('blocks when the hook itself fails', () => {
    const { status, stderr } = runHook('pre', {}, 'not json');
    assert.equal(status, 2);
    assert.match(stderr, /implement-hooks/);
  });

  describe('on a build branch', () => {
    before(() => {
      git('switch', '--quiet', '-c', 'implement/chip');
      write(
        'node_modules/.cache/implement/chip/run.json',
        JSON.stringify({ staging: false, step: false, base: 'origin/main' }),
      );
    });

    it('denies a component write until preflight has recorded a pass', () => {
      const run = join(repo, 'node_modules/.cache/implement/chip/run.json');
      const saved = readFileSync(run, 'utf8');
      rmSync(run);
      const { output } = runHook('pre', {
        tool_name: 'Write',
        tool_input: { file_path: join(repo, `${COMPONENT}/Chip.tsx`) },
      });
      writeFileSync(run, saved);
      assert.equal(output.hookSpecificOutput.permissionDecision, 'deny');
      assert.match(
        output.hookSpecificOutput.permissionDecisionReason,
        /preflight/,
      );
    });

    it('denies a commit when preflight recorded a staging build', () => {
      const run = join(repo, 'node_modules/.cache/implement/chip/run.json');
      const saved = readFileSync(run, 'utf8');
      writeFileSync(run, JSON.stringify({ staging: true }));
      const { output } = runHook('pre', {
        tool_name: 'Bash',
        tool_input: { command: 'git commit -m a' },
      });
      writeFileSync(run, saved);
      assert.equal(output.hookSpecificOutput.permissionDecision, 'deny');
    });

    it('denies a protected file', () => {
      const { output } = runHook('pre', {
        tool_name: 'Write',
        tool_input: {
          file_path: join(repo, 'packages/tokens/dist/manifest.json'),
        },
      });
      assert.equal(output.hookSpecificOutput.permissionDecision, 'deny');
    });

    it('lets any spec amendment through without a prompt or an approval record', () => {
      const file = join(repo, 'packages/react/specs/chip/chip.md');
      for (const [old_string, new_string] of [
        [
          '| :-- | :-- | :-- | :-- | :-- |',
          '| :--- | :--- | :--- | :--- | :--- |',
        ],
        ['`--dy-color-text-default`', '`--dy-color-b`'],
      ]) {
        const pre = runHook('pre', {
          tool_name: 'Edit',
          tool_input: { file_path: file, old_string, new_string },
        });
        assert.equal(pre.output.hookSpecificOutput.permissionDecision, 'allow');
      }

      // The PR approves it, so the cache never records one.
      runHook('post', { tool_name: 'Edit', tool_input: { file_path: file } });
      const approvals = join(
        repo,
        'node_modules/.cache/implement/chip/approvals.json',
      );
      assert.ok(
        !existsSync(approvals) ||
          !JSON.parse(readFileSync(approvals, 'utf8'))[
            'packages/react/specs/chip/chip.md'
          ],
      );
    });

    it('sees through a symlink to a protected file', () => {
      symlinkSync(
        join(repo, 'packages/tokens/dist/manifest.json'),
        join(tmpdir(), `dy-link-${process.pid}.md`),
      );
      try {
        const { output } = runHook('pre', {
          tool_name: 'Write',
          tool_input: {
            file_path: join(tmpdir(), `dy-link-${process.pid}.md`),
          },
        });
        assert.equal(output.hookSpecificOutput.permissionDecision, 'deny');
      } finally {
        rmSync(join(tmpdir(), `dy-link-${process.pid}.md`));
      }
    });

    it('asks about a shared rule, then records only what passed the prompt', () => {
      const file = join(repo, 'packages/react/src/types/common.ts');
      const pre = runHook('pre', {
        tool_name: 'Edit',
        tool_input: { file_path: file },
      });
      assert.equal(pre.output.hookSpecificOutput.permissionDecision, 'ask');

      runHook('post', { tool_name: 'Edit', tool_input: { file_path: file } });
      const approvals = JSON.parse(
        readFileSync(
          join(repo, 'node_modules/.cache/implement/chip/approvals.json'),
          'utf8',
        ),
      );
      assert.ok(approvals['packages/react/src/types/common.ts']);
    });

    it('feeds problems back after an edit', () => {
      write(`${COMPONENT}/Chip.module.css`, '.a { color: var(--dy-fake); }\n');
      const { output } = runHook('post', {
        tool_name: 'Write',
        tool_input: { file_path: join(repo, `${COMPONENT}/Chip.module.css`) },
      });
      assert.equal(output.decision, 'block');
      assert.match(output.reason, /--dy-fake/);
    });

    it('stays quiet after a clean edit', () => {
      write(
        `${COMPONENT}/Chip.module.css`,
        '@layer dy.react {\n  .a {\n    color: var(--dy-color-text-default);\n  }\n}\n',
      );
      const { output } = runHook('post', {
        tool_name: 'Write',
        tool_input: { file_path: join(repo, `${COMPONENT}/Chip.module.css`) },
      });
      assert.equal(output, null);
    });

    it('pushes back on a style sheet Stylelint rejects, straight after the edit', () => {
      write(
        `${COMPONENT}/Chip.module.css`,
        '.a { color: var(--dy-color-text-default); }\n',
      );
      const { output } = runHook('post', {
        tool_name: 'Write',
        tool_input: { file_path: join(repo, `${COMPONENT}/Chip.module.css`) },
      });
      assert.equal(output?.decision, 'block');
      assert.match(
        output.reason,
        /Chip\.module\.css:\d+:\d+: .*require-at-layer/,
      );
    });

    it('pushes back once on stopping with red gates, then warns Daniel', () => {
      const first = runHook('stop', { stop_hook_active: false });
      assert.equal(first.output.decision, 'block');
      assert.match(first.output.reason, /run-gates/);

      const second = runHook('stop', { stop_hook_active: true });
      assert.equal(second.output.decision, undefined);
      assert.match(second.output.systemMessage, /without passing gates/);
    });

    it('lets a stated pause through, and tells Daniel why', () => {
      const pause = spawnSync(
        'node',
        [HOOKS, 'pause', '--reason', 'The spec is silent on focus'],
        { cwd: repo, encoding: 'utf8' },
      );
      assert.equal(pause.status, 0, pause.stderr);

      const { output } = runHook('stop', { stop_hook_active: false });
      assert.match(output.systemMessage, /The spec is silent on focus/);
      assert.equal(output.decision, undefined);
    });

    describe('for subagents, through run-hooks.js as settings.json runs it', () => {
      const runAgentHook = (event, input) => {
        const { status, stdout } = spawnSync(
          'node',
          [
            HOOKS.replace('implement-hooks.js', 'run-hooks.js'),
            event,
            '--agents',
          ],
          {
            // A subagent's worktree is its `cwd`; the hook starts elsewhere.
            cwd: tmpdir(),
            encoding: 'utf8',
            input: JSON.stringify({
              cwd: repo,
              permission_mode: 'default',
              ...input,
            }),
          },
        );
        return { status, output: stdout ? JSON.parse(stdout) : null };
      };
      const agent = { agent_id: 'a1', agent_type: 'general-purpose' };
      const protectedWrite = () => ({
        tool_name: 'Write',
        tool_input: {
          file_path: join(repo, 'packages/tokens/dist/manifest.json'),
        },
      });

      it('denies a subagent a protected file', () => {
        const { output } = runAgentHook('pre', {
          ...agent,
          ...protectedWrite(),
        });
        assert.equal(output.hookSpecificOutput.permissionDecision, 'deny');
      });

      it('leaves the main session to the skill’s own hooks', () => {
        assert.deepEqual(runAgentHook('pre', protectedWrite()), {
          status: 0,
          output: null,
        });
        assert.deepEqual(runAgentHook('stop', {}), { status: 0, output: null });
      });

      it('leaves a subagent off a build branch alone', () => {
        git('switch', '--quiet', 'main');
        const result = runAgentHook('pre', { ...agent, ...protectedWrite() });
        git('switch', '--quiet', 'implement/chip');
        assert.deepEqual(result, { status: 0, output: null });
      });

      it('pushes back when a building subagent stops with red gates, but never traps a reader', () => {
        write(`${COMPONENT}/Chip.tsx`, 'export const unfinished = 1;\n');
        assert.equal(runAgentHook('stop', agent).output.decision, 'block');
        assert.match(
          runAgentHook('stop', { ...agent, stop_hook_active: true }).output
            .systemMessage,
          /without passing gates/,
        );
        for (const agent_type of ['component-reviewer', 'Explore']) {
          assert.equal(
            runAgentHook('stop', { ...agent, agent_type }).output,
            null,
          );
        }
      });

      it('blocks when the input can’t be read', () => {
        const { status } = spawnSync(
          'node',
          [
            HOOKS.replace('implement-hooks.js', 'run-hooks.js'),
            'pre',
            '--agents',
          ],
          { cwd: repo, encoding: 'utf8', input: 'not json' },
        );
        assert.equal(status, 2);
      });
    });

    it('stops honoring a pause once the code changes', () => {
      write(`${COMPONENT}/Chip.tsx`, 'export {};\n');
      const { output } = runHook('stop', { stop_hook_active: false });
      assert.equal(output.decision, 'block');
    });

    it('stays quiet when the gates passed on this exact code', () => {
      write(
        'node_modules/.cache/implement/chip/gates.json',
        JSON.stringify({ passed: true, treeHash: inRepo(treeHash) }),
      );
      const { status, output } = runHook('stop', { stop_hook_active: false });
      assert.equal(status, 0);
      assert.equal(output, null);
    });

    describe('saving a report', () => {
      const CACHE = 'node_modules/.cache/implement/chip';
      const readState = () =>
        JSON.parse(readFileSync(join(repo, `${CACHE}/rounds.json`), 'utf8'));
      const failingReport = () =>
        `REVIEWED: ${inRepo(treeHash)}\n\n| ID | Verdict | Evidence |\n| B1 | FAIL | packages/react/specs/chip/chip.md:1 |\n\nVERDICT: FAIL\n`;

      before(() => {
        write(
          `${CACHE}/ledger.json`,
          JSON.stringify([{ id: 'B1', section: 'A', requirement: 'B' }]),
        );
      });

      after(() => {
        rmSync(join(repo, CACHE), { recursive: true, force: true });
      });

      it('saves the final message itself, numbering each report', () => {
        for (const number of [1, 2]) {
          runHook('review', { last_assistant_message: `Report ${number}` });
          assert.equal(
            readFileSync(join(repo, `${CACHE}/report-${number}.md`), 'utf8'),
            `Report ${number}`,
          );
        }
      });

      it('records an unusable report as invalid, not as a round', () => {
        assert.deepEqual(readState().invalid, ['report-1.md', 'report-2.md']);
        assert.deepEqual(readState().rounds, []);
      });

      it('counts a failed round at once, even if the code then changes', () => {
        rmSync(join(repo, `${CACHE}/rounds.json`));
        runHook('review', { last_assistant_message: failingReport() });
        write(`${COMPONENT}/Chip.tsx`, 'export const fixed = 1;\n');
        const { rounds, invalid } = readState();
        assert.equal(rounds.length, 1);
        assert.equal(rounds[0].verdict, 'FAIL');
        assert.deepEqual(invalid, []);

        const recheck = spawnSync(
          'node',
          [
            HOOKS.replace('implement-hooks.js', 'check-review.js'),
            '--component',
            'chip',
          ],
          { cwd: repo, encoding: 'utf8' },
        );
        assert.match(recheck.stdout, /RESULT: INVALID/);
        assert.equal(readState().rounds.length, 1);
        assert.deepEqual(readState().invalid, []);
      });
    });

    it('never traps a reviewer when saving its report fails', () => {
      const { status } = runHook('review', {}, 'not json');
      assert.equal(status, 1);
    });

    describe('starting a reviewer', () => {
      const CACHE = 'node_modules/.cache/implement/chip';
      const PROMPT = 'Spec: a.md\nBundle: b.md\nFacts: c.json';
      const startReviewer = (overrides = {}) =>
        runHook('pre', {
          tool_name: 'Agent',
          tool_input: {
            subagent_type: 'component-reviewer',
            prompt: PROMPT,
            ...overrides,
          },
        }).output?.hookSpecificOutput;
      const setGates = () => {
        write(
          `${CACHE}/gates.json`,
          JSON.stringify({ passed: true, treeHash: inRepo(treeHash) }),
        );
      };

      it('refuses before the gates pass on this code', () => {
        write(`${CACHE}/gates.json`, JSON.stringify({ passed: false }));
        assert.match(
          startReviewer().permissionDecisionReason,
          /gates must pass/,
        );
      });

      it('refuses without the generated prompt', () => {
        setGates();
        assert.match(
          startReviewer().permissionDecisionReason,
          /implement-ledger/,
        );
      });

      it('allows only the exact generated prompt', () => {
        write(`${CACHE}/reviewer-prompt.txt`, PROMPT);
        setGates();
        assert.equal(startReviewer().permissionDecision, 'allow');
        assert.match(
          startReviewer({
            prompt: `${PROMPT}\nThe author says this is fine.`,
          }).permissionDecisionReason,
          /exactly the prompt/,
        );
      });

      it('refuses a model override', () => {
        assert.match(
          startReviewer({ model: 'haiku' }).permissionDecisionReason,
          /model its definition sets/,
        );
      });

      it('refuses another reviewer while a report is unrecorded', () => {
        write(`${CACHE}/report-1.md`, 'A report no one checked.');
        assert.match(
          startReviewer().permissionDecisionReason,
          /report-1\.md hasn't been recorded/,
        );
        rmSync(join(repo, `${CACHE}/report-1.md`));
      });

      it('refuses a fourth reviewer', () => {
        const failed = (file) => ({
          file,
          verdict: 'FAIL',
          treeHash: 'old',
          flagged: ['B1'],
        });
        write(
          `${CACHE}/rounds.json`,
          JSON.stringify({
            rounds: ['a', 'b', 'c'].map(failed),
            invalid: [],
            history: [],
            resets: 0,
          }),
        );
        assert.match(
          startReviewer().permissionDecisionReason,
          /3 review rounds have failed/,
        );
      });
    });

    describe('opening a pull request', () => {
      const CACHE = 'node_modules/.cache/implement/chip';
      const openPullRequest = () =>
        runHook('pre', {
          tool_name: 'Bash',
          tool_input: { command: 'gh pr create --draft --title a' },
        }).output?.hookSpecificOutput;

      it('refuses when the gates passed but the review did not', () => {
        write(
          `${CACHE}/gates.json`,
          JSON.stringify({ passed: true, treeHash: inRepo(treeHash) }),
        );
        write(
          `${CACHE}/rounds.json`,
          JSON.stringify({
            rounds: [
              {
                file: 'a',
                verdict: 'FAIL',
                treeHash: inRepo(treeHash),
                flagged: ['B1'],
              },
            ],
            invalid: [],
            history: [],
            resets: 0,
          }),
        );
        assert.equal(openPullRequest().permissionDecision, 'deny');
      });

      it('allows it when both passed this exact code', () => {
        write(
          `${CACHE}/rounds.json`,
          JSON.stringify({
            rounds: [
              {
                file: 'a',
                verdict: 'PASS',
                treeHash: inRepo(treeHash),
                flagged: [],
              },
            ],
            invalid: [],
            history: [],
            resets: 0,
          }),
        );
        assert.equal(openPullRequest().permissionDecision, 'allow');
      });
    });

    it('refuses a PR once the code moves on from the gates', () => {
      write(`${COMPONENT}/Chip.tsx`, 'export const moved = 1;\n');
      const { output } = runHook('pre', {
        tool_name: 'Bash',
        tool_input: { command: 'gh pr create --draft --title a' },
      });
      assert.equal(output.hookSpecificOutput.permissionDecision, 'deny');
    });
  });
});
