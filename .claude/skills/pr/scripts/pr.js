import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  summarizeBuild,
  summarizeSpecReviews,
} from '../../_shared/scripts/build-evals.js';
import { readSpecErrors } from '../../_shared/scripts/check-spec.js';
import {
  checkHandoffShape,
  handoffDirectory,
} from '../../_shared/scripts/handoff.js';
import { project } from '../../_shared/scripts/project.js';
import { USAGE_FILE } from '../../_shared/scripts/record-usage.js';
import { dropAssignments, parseCommand } from '../../_shared/scripts/shell.js';
import { readSpecEditErrors } from '../../_shared/scripts/spec-edits.js';
import {
  componentPaths,
  git,
  hasPassingReview,
  readReviewState,
  treeHash,
} from '../../_shared/scripts/verification.js';

/**
 * When a spec was last approved, meaning last changed on the base, as an ISO
 * time in UTC. Every review since then belongs to this branch's version. Null
 * for a new spec, or if git can't say.
 *
 * @param {{ spec: string, base: string, runGit?: typeof git }} options
 * @returns {string | null}
 */
export function lastApproved({ spec, base, runGit = git }) {
  const date = runGit(['log', '-1', '--format=%cI', base, '--', spec]);
  const time = Date.parse(date.output);
  return date.ok && !Number.isNaN(time) ? new Date(time).toISOString() : null;
}

/** Recorded once a branch is verified; the guard allows only its commands. */
export const readyPath = (branch) => `${handoffDirectory(branch)}/ready.json`;

/** Each skill's branch prefix, so a handoff can't claim another skill's work. */
const BRANCH_PREFIX = {
  implement: 'implement/',
  patch: 'patch/',
  refresh: 'refresh/',
  retro: 'retro/',
  spec: 'spec/',
  'sync-icons': 'icons/',
  'sync-tokens': 'tokens/',
  tidy: 'tidy/',
};

/**
 * @param {Record<string, any>} handoff
 * @param {{ branch: string, head: string }} current
 * @returns {string[]}
 */
export function checkHandoff(handoff, { branch, head }) {
  const errors = checkHandoffShape(handoff);
  if (handoff.branch !== branch) {
    errors.push(`The handoff is for ${handoff.branch}, not ${branch}.`);
  }
  if (handoff.head !== head) {
    errors.push(
      `The branch moved since the handoff (${String(handoff.head).slice(0, 7)} → ${head.slice(0, 7)}). Rerun the skill's last step, so the PR describes what's pushed.`,
    );
  }
  const prefix = BRANCH_PREFIX[handoff.skill];
  // /retro may commit on a session's unmerged branch, so only its own prefix is optional.
  if (prefix && handoff.skill !== 'retro' && !branch.startsWith(prefix)) {
    errors.push(
      `A ${handoff.skill} handoff must come from a ${prefix} branch.`,
    );
  }
  if (handoff.skill === 'implement' && handoff.draft !== true) {
    errors.push("A build's PR is always a draft.");
  }
  if (handoff.skill === 'refresh' && handoff.draft !== true) {
    errors.push("An article update's PR is always a draft.");
  }
  if (handoff.base === branch) {
    errors.push("A PR can't target its own branch.");
  }
  return errors;
}

/**
 * @param {string} command
 * @returns {{ status: number | null, output: string }}
 */
export function runShell(command) {
  const result = spawnSync(command, { shell: true, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

const shellCheck = (name, command, run) => {
  const { status, output } = run(command);
  return {
    name,
    errors:
      status === 0
        ? []
        : [
            `${command} failed:\n${output.trim().split('\n').slice(-20).join('\n')}`,
          ],
  };
};

/**
 * /pr's own check of each skill's branch, never a command the handoff names,
 * so whoever wrote the handoff can't decide how it's verified.
 *
 * @param {{ skill: string | null, branch: string, run?: typeof runShell, readSpecEdits?: typeof readSpecEditErrors }} options `skill` is null for a branch no skill handed off.
 * @returns {Promise<{ name: string, errors: string[] }[]>}
 */
export async function verifyBranch({
  skill,
  branch,
  run = runShell,
  readSpecEdits = readSpecEditErrors,
}) {
  const component = branch.slice(branch.indexOf('/') + 1);
  if (skill === 'spec') {
    const { spec, facts } = componentPaths(component);
    return [
      {
        name: 'spec ready',
        errors: await readSpecErrors({ spec, facts, isReady: true }),
      },
      shellCheck('format', 'pnpm format:check', run),
    ];
  }
  if (skill === 'implement') {
    const { cache } = componentPaths(component);
    const gatesPath = resolve(cache, 'gates.json');
    const gates = existsSync(gatesPath)
      ? JSON.parse(readFileSync(gatesPath, 'utf8'))
      : null;
    const hash = treeHash();
    return [
      {
        name: 'gates',
        errors:
          gates?.passed && gates.treeHash === hash
            ? []
            : [
                'The gates must pass on this exact code. Run /implement to its end.',
              ],
      },
      {
        name: 'review',
        errors: hasPassingReview(readReviewState(cache), hash)
          ? []
          : ['The latest cold review must pass this exact code.'],
      },
    ];
  }
  if (skill === 'sync-tokens') {
    return [shellCheck('tokens', project.commands.buildTokens, run)];
  }
  if (skill === 'sync-icons') {
    return [shellCheck('icons', project.commands.buildIcons, run)];
  }
  // The gates ran on this exact fix in /patch, so they aren't run twice.
  if (skill === 'patch') {
    return [
      shellCheck(
        'patch',
        'node .claude/skills/patch/scripts/check-patch.js --pr',
        run,
      ),
    ];
  }
  if (skill === 'tidy') {
    return [
      { name: 'spec edits', errors: await readSpecEdits() },
      shellCheck('format', 'pnpm format:check', run),
    ];
  }
  return [
    ...(skill === 'refresh'
      ? [
          shellCheck(
            'article update',
            `node .claude/skills/refresh/scripts/check-update.js --article ${shellQuote(component)}`,
            run,
          ),
        ]
      : []),
    ...project.commands.verify.map((command) =>
      shellCheck(command, command, run),
    ),
  ];
}

const normalize = (heading) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Fills the repo's PR template from the handoff's sections, matched by heading,
 * drops template sections nothing filled, and appends the rest in order.
 *
 * @param {{ template: string, body: Record<string, string>, footer?: string }} options
 * @returns {string}
 */
export function renderBody({ template, body, footer }) {
  const headings = [...template.matchAll(/^## (.+?)\s*$/gm)].map(
    ([, heading]) => heading,
  );
  const used = new Set();
  const sections = [];
  for (const heading of headings) {
    const key = Object.keys(body).find(
      (name) => normalize(name) === normalize(heading),
    );
    if (key) {
      sections.push(`## ${heading}\n\n${body[key]}`);
      used.add(key);
    }
  }
  for (const [name, text] of Object.entries(body)) {
    if (!used.has(name)) sections.push(`## ${name}\n\n${text}`);
  }
  if (footer) sections.push(footer);
  return `${sections.join('\n\n')}\n`;
}

/** @param {string} text */
export const shellQuote = (text) => `'${text.replaceAll("'", `'\\''`)}'`;

/** The first `gh` in the profile that runs. */
export function findGh() {
  return (
    project.gh.find(
      (command) => spawnSync(command, ['--version']).status === 0,
    ) ?? project.gh[0]
  );
}

/**
 * The branch's open PR into the base, the one `gh pr create` would refuse to
 * duplicate. A fork's branch of the same name isn't this branch.
 *
 * @param {{ gh: string, branch: string, base: string, run?: typeof runShell }} options
 * @returns {{ pr: { number: number, url: string, title: string, body: string } | null, warning: string | null }}
 */
export function findOpenPr({ gh, branch, base, run = runShell }) {
  const { status, output } = run(
    `${gh} pr list --state open --head ${shellQuote(branch)} --base ${shellQuote(base)} --json number,url,title,body,isCrossRepository`,
  );
  try {
    if (status !== 0) throw new Error(output.trim());
    const pr = JSON.parse(output).find((open) => !open.isCrossRepository);
    return { pr: pr ?? null, warning: null };
  } catch (error) {
    return {
      pr: null,
      warning: `Couldn't check GitHub for an open PR, so the commands below open a new one: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

// GitHub trims a body, and its editor saves CRLF line endings.
const toComparable = (text) => text.replaceAll('\r\n', '\n').trim();

/**
 * What to change on a PR that's already open. A field /pr never rendered was
 * edited by a person, so it's kept: their words win over the handoff's.
 *
 * @param {{ open: { title: string, body: string }, next: { title: string, body: string }, rendered: { title: string, body: string }[] }} options `rendered` is every title and body /pr has rendered for this branch
 * @returns {{ update: ('title' | 'body')[], keep: ('title' | 'body')[] }}
 */
export function planUpdate({ open, next, rendered }) {
  const changed = /** @type {const} */ (['title', 'body']).filter(
    (field) => toComparable(open[field]) !== toComparable(next[field]),
  );
  const isOurs = (field) =>
    rendered.some(
      (earlier) => toComparable(earlier[field]) === toComparable(open[field]),
    );
  return {
    update: changed.filter(isOurs),
    keep: changed.filter((field) => !isOurs(field)),
  };
}

/**
 * @param {{ gh: string, branch: string, base: string, title: string, draft: boolean, bodyPath: string, existing?: { number: number, update: ('title' | 'body')[] } | null }} options `existing` is the branch's open PR, which is updated instead of opened again.
 * @returns {string[]} The push, then the PR, exactly as the guard will allow them.
 */
export function buildCommands({
  gh,
  branch,
  base,
  title,
  draft,
  bodyPath,
  existing = null,
}) {
  const push = `git push -u origin ${branch}`;
  if (existing !== null) {
    if (existing.update.length === 0) return [push];
    return [
      push,
      [
        `${gh} pr edit ${existing.number}`,
        ...(existing.update.includes('title')
          ? [`--title ${shellQuote(title)}`]
          : []),
        ...(existing.update.includes('body')
          ? [`--body-file ${bodyPath}`]
          : []),
      ].join(' '),
    ];
  }
  return [
    push,
    [
      `${gh} pr create --base ${base} --head ${branch}`,
      `--title ${shellQuote(title)} --body-file ${bodyPath}`,
      ...(draft ? ['--draft'] : []),
    ].join(' '),
  ];
}

const OUTBOUND = /\bgit\s+push\b|\bpr\s+create\b/;
// These run the text they're given, so a mention inside it may be a command.
const SHELLS = new Set(['bash', 'dash', 'eval', 'sh', 'source', 'ssh', 'zsh']);
const STARTS_PROCESS =
  /\b(?:child_process|exec(?:File)?Sync|spawnSync|subprocess|os\.(?:system|popen))\b/;
const GIT_VALUE_OPTIONS = new Set(['-C', '-c', '--git-dir', '--work-tree']);
// A heredoc with a quoted delimiter is data: the shell runs nothing in it.
const LITERAL_HEREDOC =
  /(<<-?[ \t]*(['"])([\w.-]+)\2[^\n]*\n)(?:[\s\S]*?\n)??[ \t]*\3(?![^\s)"';|&])/g;

const toName = (token) => token.split('/').at(-1) ?? '';

/** The subcommand git runs, past options such as `-C <path>`. */
function toGitSubcommand(args) {
  for (let index = 0; index < args.length; index += 1) {
    if (GIT_VALUE_OPTIONS.has(args[index])) index += 1;
    else if (!args[index].startsWith('-')) return args[index];
  }
  return '';
}

/**
 * Whether a command pushes or opens a PR, rather than only mentioning it: in a
 * search, a commit message or a note. What can't be told apart counts as
 * outbound, so a doubt denies.
 *
 * @param {string} command
 * @returns {boolean}
 */
export function isOutbound(command) {
  if (!/\bpush\b|\bpr\s+create\b/.test(command)) return false;
  const text = command.replaceAll(LITERAL_HEREDOC, '$1$3');
  const { commands, isUnclosed, substitutionIndex } = parseCommand(text);
  // Any position, so `time git push` and `then git push` count too.
  const isCall = commands.map(dropAssignments).some((tokens) =>
    tokens.some((token, index) => {
      const args = tokens.slice(index + 1);
      return (
        (toName(token) === 'git' && toGitSubcommand(args) === 'push') ||
        (token === 'pr' && args[0] === 'create')
      );
    }),
  );
  if (isCall) return true;
  if (!OUTBOUND.test(command)) return false;
  return (
    isUnclosed ||
    STARTS_PROCESS.test(command) ||
    commands.flat().some((token) => SHELLS.has(toName(token))) ||
    (substitutionIndex !== -1 && OUTBOUND.test(text.slice(substitutionIndex)))
  );
}

/**
 * Only /pr pushes or opens a PR, and only with the exact commands it printed
 * for the exact commit it verified.
 *
 * @param {{ command: string, ready: { branch: string, head: string, commands: string[] } | null, branch: string, head: string }} options
 * @returns {{ decision: 'deny', reason: string } | null} `null` lets it run.
 */
export function decideGuard({ command, ready, branch, head }) {
  const trimmed = command.trim();
  if (!isOutbound(trimmed)) return null;
  if (ready === null || ready.branch !== branch) {
    return {
      decision: 'deny',
      reason:
        'Run prepare-pr.js first: only a verified branch is pushed or opened as a PR.',
    };
  }
  if (ready.head !== head) {
    return {
      decision: 'deny',
      reason: 'The branch moved since prepare-pr.js verified it. Run it again.',
    };
  }
  return ready.commands.includes(trimmed)
    ? null
    : {
        decision: 'deny',
        reason:
          'Run exactly the commands prepare-pr.js printed, one at a time, with nothing added: no `cd`, pipe or second command.',
      };
}

/**
 * A commit that only adds or removes conformance records: the one change /pr
 * makes to a branch. A merge never counts, so one can't hide other work.
 *
 * @param {{ files: string[], parents: number }} commit
 * @returns {boolean}
 */
export function isLogOnlyCommit({ files, parents }) {
  return (
    parents === 1 &&
    files.length > 0 &&
    files.every((file) => file.startsWith(`${project.paths.evalsLog}/`))
  );
}

/**
 * The newest commit that's the branch's own work, and the log-only commits
 * /pr added above it, newest first. The handoff and the record describe the
 * work; the log commits only describe it.
 *
 * @param {{ runGit?: typeof git }} [options]
 * @returns {{ work: string, logCommits: string[] }}
 */
export function findWorkCommit({ runGit = git } = {}) {
  const logCommits = [];
  let commit = runGit(['rev-parse', 'HEAD']).output;
  for (;;) {
    const files = runGit([
      'diff-tree',
      '--no-commit-id',
      '--name-only',
      '-r',
      '--root',
      commit,
    ]).output;
    const parents =
      runGit(['rev-list', '--parents', '-n', '1', commit]).output.split(' ')
        .length - 1;
    if (
      !isLogOnlyCommit({ files: files.split('\n').filter(Boolean), parents })
    ) {
      return { work: commit, logCommits };
    }
    logCommits.push(commit);
    commit = runGit(['rev-parse', `${commit}^`]).output;
  }
}

/**
 * @param {string} file
 * @returns {string | null} The record's source kind, or null if unreadable
 */
function readRecordKind(file) {
  try {
    return JSON.parse(readFileSync(resolve(file), 'utf8')).source.kind;
  } catch {
    return null;
  }
}

/**
 * Scores the branch and commits its record, replacing any record an earlier
 * /pr added to this branch, so a merged PR adds exactly one. Records made by
 * hand or by an eval run stay. Measuring never
 * blocks a PR: if scoring fails, nothing is committed and a warning says why.
 *
 * @param {{ branch: string, base: string, skill: string | null, run?: typeof runShell, runGit?: typeof git, readKind?: typeof readRecordKind, hasFile?: (path: string) => boolean }} options
 * @returns {{ file: string | null, removed: string[], warning: string | null }}
 */
/**
 * The newest record on the base branch that's also on disk here, for the
 * scorer to reuse the scores of workspaces nobody changed since.
 *
 * @param {{ base: string, runGit?: typeof git, hasFile?: (path: string) => boolean }} options
 * @returns {string | null}
 */
export function findLatestRecord({
  base,
  runGit = git,
  hasFile = (path) => existsSync(resolve(path)),
}) {
  const { output } = runGit([
    'ls-tree',
    '--name-only',
    `origin/${base}`,
    `${project.paths.evalsLog}/`,
  ]);
  return (
    output
      .split('\n')
      .filter((file) => file.endsWith('.json') && hasFile(file))
      .sort()
      .at(-1) ?? null
  );
}

export function logConformance({
  branch,
  base,
  skill,
  run = runShell,
  runGit = git,
  readKind = readRecordKind,
  hasFile = (path) => existsSync(resolve(path)),
}) {
  let buildFlag = '';
  const component = branch.slice(branch.indexOf('/') + 1);
  // A spec branch's reviews count whether /spec handed it off or not: a page
  // spec is written outside /spec, but its spec-reviewer rounds are recorded.
  const build =
    skill === 'implement'
      ? summarizeBuild({
          skill,
          component,
          cache: componentPaths(component).cache,
        })
      : branch.startsWith('spec/')
        ? summarizeSpecReviews({
            component,
            cache: componentPaths(component, 'spec').cache,
            since: lastApproved({
              spec: componentPaths(component, 'spec').spec,
              base,
              runGit,
            }),
          })
        : null;
  if (
    build !== null &&
    (skill === 'implement' || build.reviewRounds.length > 0)
  ) {
    const buildPath = `${handoffDirectory(branch)}/build.json`;
    mkdirSync(resolve(handoffDirectory(branch)), { recursive: true });
    writeFileSync(resolve(buildPath), JSON.stringify(build, null, 2));
    buildFlag = ` --build-file ${buildPath}`;
  }

  // What each skill run behind the branch cost, as record-usage.js measured it.
  const usagePath = `${handoffDirectory(branch)}/${USAGE_FILE}`;
  const usageFlag = hasFile(usagePath)
    ? ` --usage-file ${shellQuote(usagePath)}`
    : '';

  // Workspaces the branch left alone keep the base's latest score, so a PR
  // lints only the code it changed.
  const previous = findLatestRecord({ base, runGit, hasFile });
  const reuseFlag = previous ? ` --reuse ${shellQuote(previous)}` : '';

  const { status, output } = run(
    `${project.commands.score} --log --source pr --branch ${shellQuote(branch)}${buildFlag}${usageFlag}${reuseFlag}`,
  );
  const file = /^LOGGED: (\S+)$/m.exec(output)?.[1] ?? null;
  if (status !== 0 || file === null) {
    return {
      file: null,
      removed: [],
      warning: `Scoring failed, so this PR adds no conformance record:\n${output.trim().split('\n').slice(-10).join('\n')}`,
    };
  }

  const removed = runGit([
    'diff',
    '--name-only',
    '--diff-filter=A',
    `origin/${base}...HEAD`,
    '--',
    project.paths.evalsLog,
  ])
    .output.split('\n')
    .filter(
      (earlier) => earlier && earlier !== file && readKind(earlier) === 'pr',
    );
  if (removed.length > 0) runGit(['rm', '--quiet', '--', ...removed]);
  runGit(['add', '--', file]);
  const committed = runGit([
    'commit',
    '--quiet',
    '-m',
    `chore(evals): log conformance for ${branch}`,
    '--',
    file,
    ...removed,
  ]);
  return committed.ok
    ? { file, removed, warning: null }
    : { file: null, removed: [], warning: `Couldn't commit ${file}.` };
}
