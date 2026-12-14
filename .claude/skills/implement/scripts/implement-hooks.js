import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
} from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { TOKEN_REFERENCE, project } from '../../_shared/scripts/project.js';
import { parseSpec } from '../../_shared/scripts/spec.js';
import {
  checkInlineStyles,
  checkRawColors,
  checkSuppressions,
  checkTokensExist,
  expectedTokens,
  isExampleFile,
} from '../../_shared/scripts/check-component.js';
import {
  processLatestReport,
  readReport,
} from '../../_shared/scripts/check-review.js';
import {
  appendEntry,
  HOOK_EVENTS_FILE,
} from '../../_shared/scripts/build-evals.js';
import { lintStyleSheet } from './lint-styles.js';
import {
  buildKind,
  classifyPath,
  componentHome,
  componentPaths,
  findReviewLimit,
  git,
  hashFile,
  hasPassingReview,
  isReportRecorded,
  toComponentFolderKey,
  latestReport,
  nextReport,
  readApprovals,
  readReviewState,
  readRun,
  resetReviewRounds,
  REVIEW_HOOK_ERROR,
  treeHash,
} from '../../_shared/scripts/verification.js';

/*
 ** Claude Code runs these hooks, so the author can't choose to skip them. The skill
 ** registers them for the whole session once /implement runs, and settings.json
 ** for every subagent, so they only act on a `implement/*` branch, leaving /spec
 ** and /sync-tokens alone.
 */

const IMPLEMENT_BRANCH = /^implement\/(.+)$/;
const FILE_TOOLS = new Set(['Edit', 'NotebookEdit', 'Write']);
const SUBAGENT_TOOLS = new Set(['Agent', 'Task']);
const RESET_FLAG = '--reset';
// Agents that can't edit or run the gates, so stopping one finishes no build.
const READ_ONLY_AGENTS = new Set([
  ...Object.values(project.reviewers),
  'Explore',
  'Plan',
]);

/**
 * The one subagent a build may start: a component's or a page's cold reviewer.
 *
 * @param {string} name The spec's name
 */
export const reviewerFor = (name) =>
  buildKind(name) === 'page'
    ? project.reviewers.pattern
    : project.reviewers.component;

/**
 * Whether a file is spec Markdown this build may amend at the prompt: the
 * component's own spec, or any page spec for a page, which builds on others.
 *
 * @param {string} file Path relative to the repo root
 * @param {string} name The spec's name
 */
export function isAmendableSpec(file, name) {
  const paths = componentPaths(name);
  return paths.kind === 'page'
    ? file.startsWith(`${project.pages.specs}/`) && file.endsWith('.md')
    : file === paths.spec;
}
const SCRIPTS_DIRECTORY = '.claude/skills/implement/scripts';
const MANIFEST = project.paths.tokensManifest;
const SYSTEM_TOKEN = TOKEN_REFERENCE;
// The docs confirm a hook's `ask` reaches a person in these. Elsewhere it may
// not, and a rule change no one saw is the one thing this guard exists to stop.
const PROMPTING_MODES = new Set(['auto', 'default']);

const READ_ONLY_COMMANDS = new Set([
  'basename',
  'cat',
  'cut',
  'diff',
  'dirname',
  'echo',
  'file',
  'grep',
  'head',
  'jq',
  'ls',
  'nl',
  'printf',
  'pwd',
  'realpath',
  'rg',
  'stat',
  'tail',
  'tr',
  'wc',
  'which',
]);
const GIT_COMMANDS = new Set([
  'add',
  'blame',
  'cat-file',
  'commit',
  'diff',
  'fetch',
  'grep',
  'log',
  'ls-files',
  'merge-base',
  'rev-list',
  'rev-parse',
  'show',
  'show-ref',
  'status',
]);
// `sed -n` that only prints line ranges, such as `1,40p` or `10p;$p`: a script
// with any other command could write (`w`) or run one (`e`).
const SED_PRINT_SCRIPT = /^(?:(?:\d+|\$)(?:,(?:\d+|\$))?p;?)+$/;
// Programs that can change a file they name. Any other command that names a
// protected path only asks, since a read of it is harmless.
const WRITING_COMMANDS = new Set([
  'chmod',
  'chown',
  'cp',
  'dd',
  'install',
  'ln',
  'mv',
  'node',
  'patch',
  'perl',
  'python',
  'python3',
  'rm',
  'rmdir',
  'rsync',
  'ruby',
  'tee',
  'touch',
  'truncate',
]);
const INTERPRETERS = new Set(['node', 'perl', 'python', 'python3', 'ruby']);
const INLINE_SCRIPT_FLAG = /^(?:-\w*[ecp]|--eval|--expression|--print)$/;
const GIT_WRITING_COMMANDS = new Set([
  'am',
  'apply',
  'checkout',
  'cherry-pick',
  'clean',
  'merge',
  'mv',
  'pull',
  'rebase',
  'reset',
  'restore',
  'revert',
  'rm',
  'stash',
]);
// The component package's own scripts, so a check can run before the gates.
const COMPONENT_SCRIPTS = new Set(['build', 'check-types', 'lint', 'test']);
const WRITING_FLAG =
  /^(-i|--in-place|--write|--fix|-delete|-exec|-execdir|-ok)\b/;
// Beyond the commands above, these still reach the approver: they add
// dependencies, reach the network, or run a command the hooks can't read.
// pnpm runs the repo's own scripts and binaries freely; only these reach it.
const PACKAGE_MANAGERS = new Set(['bun', 'bunx', 'npm', 'npx', 'pnpx', 'yarn']);
const PNPM_DEPENDENCY_COMMANDS = new Set([
  'add',
  'dedupe',
  'dlx',
  'i',
  'import',
  'install',
  'link',
  'patch',
  'patch-commit',
  'prune',
  'remove',
  'rm',
  'self-update',
  'setup',
  'store',
  'un',
  'uninstall',
  'unlink',
  'up',
  'update',
  'upgrade',
]);
// pnpm options that take the next argument as their value.
const PNPM_VALUE_OPTIONS = new Set(['--filter', '-F', '--dir', '-C']);
// Bringing the build up to date with the default branch, or setting work
// aside and back, discards nothing.
const SAFE_STASH = new Set(['list', 'show', 'push', 'pop', 'apply']);
const NETWORK_COMMANDS = new Set(['curl', 'nc', 'scp', 'ssh', 'wget']);
const WRAPPER_COMMANDS = new Set([
  'bash',
  'env',
  'eval',
  'exec',
  'sh',
  'source',
  'sudo',
  'xargs',
  'zsh',
]);

const ASSIGNMENT = /^(\w+)=([\s\S]*)$/;
const SUBSTITUTION = /\$\(|`/;

/**
 * Splits a shell command into its simple commands, and the files its
 * redirects write to. It follows what decides where a write lands: variables
 * set to plain text, `cd`, subshells and heredocs, whose text is data and not
 * commands. Anything this can't be sure of counts as unsafe, which only means
 * its paths are checked more closely.
 *
 * @param {string} command
 * @param {{ directory?: string, variables?: Map<string, string> }} [context] Where the command runs, and the variables it can read
 * @returns {{ commands: string[][], directories: string[], heredocs: string[], isUnsafe: boolean, writesTo: string[] }} `directories` holds the folder each command runs in, relative to the start (`''`) or absolute
 */
export function parseCommand(
  command,
  { directory: startDirectory = '', variables: startVariables } = {},
) {
  const commands = [];
  const directories = [];
  const heredocs = [];
  const writesTo = [];
  const variables = new Map(
    startVariables ?? [
      ['HOME', homedir()],
      ['TMPDIR', tmpdir()],
    ],
  );
  const subshells = [];
  let pendingHeredocs = [];
  let directory = startDirectory;
  let tokens = [];
  let token = '';
  let hasToken = false;
  let quote = null;
  let substitutionDepth = 0;
  let isUnsafe = false;
  let isRedirecting = false;

  const toPath = (path) =>
    directory === '' || isAbsolute(path) ? path : join(directory, path);
  const endToken = () => {
    if (hasToken) {
      tokens.push(token);
      if (isRedirecting) writesTo.push(toPath(token));
      isRedirecting = false;
    }
    token = '';
    hasToken = false;
  };
  const endCommand = () => {
    endToken();
    if (tokens.length > 0) {
      commands.push(tokens);
      directories.push(directory);
      if (tokens[0] === 'cd') directory = toPath(tokens[1] ?? homedir());
      // Only a command that's nothing but assignments sets them for what follows.
      const assignments = tokens[0] === 'export' ? tokens.slice(1) : tokens;
      if (assignments.every((part) => ASSIGNMENT.test(part))) {
        for (const part of assignments) {
          const [, name, value] = part.match(ASSIGNMENT);
          if (SUBSTITUTION.test(value)) variables.delete(name);
          else variables.set(name, value);
        }
      }
    }
    tokens = [];
  };
  /** Reads past the heredocs a line opened, to the line that closes each. */
  const skipHeredocs = (from) => {
    let position = from;
    for (const { delimiter, isLiteral } of pendingHeredocs) {
      const lines = command.slice(position).split('\n');
      const last = lines.findIndex((line) => line.trim() === delimiter);
      const body = (last === -1 ? lines : lines.slice(0, last)).join('\n');
      heredocs.push(body);
      position =
        last === -1
          ? command.length
          : position + lines.slice(0, last + 1).join('\n').length + 1;
      // An unquoted heredoc still runs the substitutions in its text.
      for (const [, inner, ticked] of isLiteral
        ? []
        : body.matchAll(/(?<!\\)(?:\$\(([^()]*)\)|`([^`]*)`)/g)) {
        const nested = parseCommand(inner ?? ticked ?? '', {
          directory,
          variables,
        });
        commands.push(...nested.commands);
        directories.push(...nested.directories);
        writesTo.push(...nested.writesTo);
      }
    }
    pendingHeredocs = [];
    return position;
  };

  for (let index = 0; index < command.length; index += 1) {
    const character = command[index];
    const next = command[index + 1];

    if (quote === "'") {
      if (character === "'") quote = null;
      else token += character;
      continue;
    }
    if (character === '`' || (character === '$' && next === '(')) {
      isUnsafe = true;
      hasToken = true;
      token += character;
      if (character === '$') {
        token += next;
        index += 1;
        if (quote === null) substitutionDepth += 1;
      }
      continue;
    }
    if (character === '$') {
      const [reference, name] =
        command
          .slice(index)
          .match(/^\$(?:\{(\w+)\}|(\w+))/)
          ?.filter((part) => part !== undefined) ?? [];
      const value = variables.get(name);
      token += value ?? character;
      hasToken = true;
      if (value !== undefined) index += reference.length - 1;
      continue;
    }
    if (quote === '"') {
      if (character === '"') quote = null;
      else token += character;
      continue;
    }

    if (character === '"' || character === "'") {
      quote = character;
      hasToken = true;
    } else if (character === '\\') {
      index += 1;
      // A backslash at the end of a line only continues it.
      if (next !== '\n') {
        token += next ?? '';
        hasToken = true;
      }
    } else if (character === '#' && !hasToken) {
      while (index + 1 < command.length && command[index + 1] !== '\n') {
        index += 1;
      }
    } else if (character === '~' && !hasToken && /^[/\s]?$/.test(next ?? '')) {
      token = homedir();
      hasToken = true;
    } else if (character === '<' && next === '<') {
      isUnsafe = true;
      endToken();
      const heredoc = command
        .slice(index)
        .match(/^<<-?[ \t]*(['"\\]?)([\w.-]+)['"]?/);
      if (command[index + 2] === '<') {
        index += 2;
      } else if (heredoc) {
        pendingHeredocs.push({
          delimiter: heredoc[2],
          isLiteral: heredoc[1] !== '',
        });
        index += heredoc[0].length - 1;
      } else {
        index += 1;
      }
    } else if (character === '>') {
      // `2>&1` and `> /dev/null` write nothing worth guarding.
      const rest = command.slice(index + 1);
      const harmless = rest.match(/^(&\d|>?\s*\/dev\/null)/);
      if (/^\d$/.test(token)) {
        token = '';
        hasToken = false;
      }
      if (harmless) {
        index += harmless[0].length;
      } else {
        isUnsafe = true;
        endToken();
        isRedirecting = true;
        if (command[index + 1] === '>') index += 1;
      }
    } else if (character === ')' && substitutionDepth > 0) {
      substitutionDepth -= 1;
      token += character;
      hasToken = true;
    } else if (character === '(') {
      endCommand();
      subshells.push(directory);
    } else if (character === ')') {
      endCommand();
      // What a subshell changes to doesn't outlive it.
      directory = subshells.pop() ?? directory;
    } else if (/[;|&\n]/.test(character)) {
      endCommand();
      if (character === '\n' && pendingHeredocs.length > 0) {
        index = skipHeredocs(index + 1) - 1;
      }
    } else if (/\s/.test(character)) {
      endToken();
    } else {
      token += character;
      hasToken = true;
    }
  }
  endCommand();
  return {
    commands,
    directories,
    heredocs,
    isUnsafe: isUnsafe || quote !== null,
    writesTo,
  };
}

/**
 * A command without the assignments in front of it, so `CI=1 rm` is judged as
 * `rm`. One that only assigns has nothing left.
 *
 * @param {string[]} tokens
 * @returns {string[]}
 */
export function dropAssignments(tokens) {
  const first = tokens.findIndex((token) => !ASSIGNMENT.test(token));
  return first === -1 ? [] : tokens.slice(first);
}

/**
 * A writing command's arguments without the code written inline in them, such
 * as `node -e '…'` or a `sed` script: that's text, not a path.
 *
 * @param {string[]} tokens
 * @returns {string[]}
 */
export function dropInlineScripts([program = '', ...args]) {
  const name = program.split('/').at(-1) ?? '';
  const isSed = name === 'sed';
  if (!isSed && !INTERPRETERS.has(name)) return [program, ...args];
  const isScript = (_arg, index) =>
    INLINE_SCRIPT_FLAG.test(args[index - 1] ?? '');
  const script =
    isSed && !args.some(isScript)
      ? args.findIndex((arg) => arg !== '' && !arg.startsWith('-'))
      : -1;
  return [
    program,
    ...args.filter((arg, index) => index !== script && !isScript(arg, index)),
  ];
}

/**
 * The commands a build needs, approved without a closer look. Any other
 * command runs too, unless it can write to a protected path or
 * `findPersonReason` names a reason the approver must see it.
 *
 * @param {string[]} tokens
 * @param {string} component
 * @returns {boolean}
 */
export function isExpectedCommand(tokens, component) {
  const [program, ...args] = tokens;
  const [first, second, third] = args;

  if (args.includes(RESET_FLAG)) return false;
  if (READ_ONLY_COMMANDS.has(program)) return true;
  if (program === 'sed') {
    const [script, ...rest] = args.filter((arg) => arg !== '-n');
    return (
      args.includes('-n') &&
      SED_PRINT_SCRIPT.test(script ?? '') &&
      rest.every((arg) => !arg.startsWith('-'))
    );
  }
  if (program === 'find') {
    return !args.some((arg) => /^-(exec|ok|delete|fprint|fls)/.test(arg));
  }
  if (program === 'git') {
    if (GIT_COMMANDS.has(first)) {
      return !args.some((arg) =>
        /^(--output|-O|--open-files-in-pager)/.test(arg),
      );
    }
    if (first === 'stash') return second === 'list' || second === 'show';
    if (first === 'branch') return second === '--show-current';
    if (first === 'switch') {
      return args
        .slice(1)
        .every((arg) => arg === '-c' || IMPLEMENT_BRANCH.test(arg));
    }
    return (
      first === 'push' &&
      args.length === 4 &&
      second === '-u' &&
      third === 'origin' &&
      args[3] === `implement/${component}`
    );
  }
  if (program === 'pnpm') {
    if (first === 'format:check') return args.length === 1;
    if (first === 'turbo') return second === 'run';
    if (first === '--filter') {
      return (
        (second === project.packages.tokens && third === 'build') ||
        (second === project.packages.storybook && third === 'test') ||
        (second === project.packages.components &&
          COMPONENT_SCRIPTS.has(third)) ||
        (second === project.pages.package && COMPONENT_SCRIPTS.has(third))
      );
    }
    if (first === 'exec' && second === 'prettier') {
      const files = args.slice(3);
      // Prettier only reformats, so the spec's contract can't change: its
      // Markdown may be formatted too, though no other protected file may.
      return (
        (third === '--check' && files.length > 0) ||
        (third === '--write' &&
          files.length > 0 &&
          files.every(
            (arg) =>
              classifyPath(arg, component) === 'allow' ||
              isAmendableSpec(arg, component),
          ))
      );
    }
    return false;
  }
  if (program === 'node') {
    const scripts = first === '--test' ? args.slice(1) : [first];
    return (
      scripts.length > 0 &&
      scripts.every((script) =>
        /^\.claude\/skills\/(implement|pr|spec)\/scripts\/[\w*.-]+\.js$/.test(
          script ?? '',
        ),
      )
    );
  }
  if (project.gh.includes(program)) {
    return first === 'pr' && (second === 'view' || second === 'create');
  }
  return false;
}

/**
 * Whether a command can change a file it names. Unknown programs that merely
 * read get a prompt, never a denial.
 *
 * @param {string[]} tokens
 * @returns {boolean}
 */
export function isWritingCommand([program = '', first, ...rest]) {
  const name = program.split('/').at(-1) ?? '';
  if (WRITING_COMMANDS.has(name)) return true;
  if (name === 'git') {
    return GIT_WRITING_COMMANDS.has(first ?? '') || first === '-C';
  }
  return [first, ...rest].some((arg) => WRITING_FLAG.test(arg ?? ''));
}

/**
 * Splits out the commands a `$(…)` or backtick substitution runs, so one
 * can't hide inside another's arguments.
 *
 * @param {string[]} tokens
 * @returns {string[][]}
 */
export function toSubcommands(tokens) {
  const subcommands = [[]];
  for (const token of tokens) {
    const match = token.match(/^(?:\w+=)?(?:\$\(|`)+([\s\S]*)$/);
    if (match) {
      subcommands.push(match[1] ? [match[1]] : []);
    } else {
      subcommands.at(-1)?.push(token.replace(/[)`]+$/, ''));
    }
  }
  return subcommands.filter((subcommand) => subcommand.length > 0);
}

/**
 * The paths written inside a token, such as `Path(packages/react/a.ts)` in a
 * script line. URLs are dropped, since they name no file.
 *
 * @param {string} token
 * @returns {string[]}
 */
export function findPathsInToken(token) {
  return (
    token
      .replaceAll(/\w+:\/\/\S*/g, '')
      .match(/\/?[\w@.~-]+(?:\/[\w@.~*-]+)+\/?/g) ?? []
  );
}

/**
 * The pnpm command a call runs, past options such as `--filter <package>`.
 *
 * @param {string[]} args
 * @returns {string}
 */
export function toPnpmCommand(args) {
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index] ?? '';
    if (PNPM_VALUE_OPTIONS.has(arg)) index += 1;
    else if (!arg.startsWith('-')) return arg;
  }
  return '';
}

/**
 * A git write that discards nothing: merging the default branch in, or a stash
 * that keeps its entry.
 *
 * @param {string[]} args
 * @returns {boolean}
 */
function isSafeGitWrite([first, second = 'push', ...rest]) {
  if (first === 'stash') return SAFE_STASH.has(second);
  if (first !== 'merge') return false;
  const refs = [second, ...rest].filter((arg) => !arg.startsWith('-'));
  return (
    refs.length === 1 &&
    [project.defaultBranch, `origin/${project.defaultBranch}`].includes(
      refs[0] ?? '',
    ) &&
    [second, ...rest].every(
      (arg) => !arg.startsWith('-') || arg === '--no-edit',
    )
  );
}

/**
 * Why an unexpected command needs the approver, or `null` when it can run on
 * its own. Only what's hard to undo, reaches outside the machine, adds a
 * dependency (AGENTS.md) or leaves the hooks behind gets a prompt.
 *
 * @param {string[]} tokens
 * @returns {string | null}
 */
export function findPersonReason([program = '', first = '', ...rest]) {
  const name = program.split('/').at(-1) ?? '';
  if (name === 'git') {
    if (first === 'switch' || first === 'checkout') {
      return 'Leave the build branch? Off an implement/* branch these hooks stop guarding the build.';
    }
    if (isSafeGitWrite([first, ...rest])) return null;
    if (GIT_WRITING_COMMANDS.has(first)) {
      return `git ${first} can discard work. Run it?`;
    }
    if (first === 'push' || first === 'remote' || first === '-C') {
      return 'This git command reaches outside the build. Run it?';
    }
    return null;
  }
  if (project.gh.includes(program) || name === 'gh') {
    return 'This gh command reaches GitHub. Run it?';
  }
  if (
    PACKAGE_MANAGERS.has(name) ||
    (name === 'pnpm' &&
      PNPM_DEPENDENCY_COMMANDS.has(toPnpmCommand([first, ...rest])))
  ) {
    return 'Package manager commands can add or change dependencies, which need approval (AGENTS.md). Run it?';
  }
  if (NETWORK_COMMANDS.has(name)) {
    return 'This command reaches the network. Run it?';
  }
  if (WRAPPER_COMMANDS.has(name)) {
    return `${name} runs another command the hooks can't read. Run it?`;
  }
  return null;
}

// A branch or a ref isn't a path, and a person still approves leaving the branch.
const toPathCandidates = (tokens) =>
  tokens[0] === 'git' && ['fetch', 'merge', 'switch'].includes(tokens[1] ?? '')
    ? []
    : tokens;

/** Follows symlinks, so a link can't disguise a protected file as an outside one. */
function toRealPath(path) {
  return existsSync(path)
    ? realpathSync(path)
    : join(toRealPath(dirname(path)), basename(path));
}

// `allow` approves a call the build needs, so it runs without a prompt; the deny
// rules in settings.json still apply. `pass` has no opinion, so the normal
// permission flow decides, as it does for a file outside the repo.
const allow = () => ({ decision: 'allow', reason: '' });
const pass = () => ({ decision: 'pass', reason: '' });
const deny = (reason) => ({ decision: 'deny', reason });

/** `ask` only where a person will see it, because silence must never approve a rule. */
const ask = (reason, mode) =>
  PROMPTING_MODES.has(mode)
    ? { decision: 'ask', reason }
    : deny(`${reason} This needs a person, and ${mode} mode may not ask one.`);

/**
 * @param {{ tool: string, input: Record<string, any>, component: string, mode: string, root: string, cwd: string, run: { staging: boolean } | null, isReadyForPullRequest: () => boolean, findReviewerProblem: (input: Record<string, any>) => string | null }} options
 * @returns {{ decision: 'allow' | 'ask' | 'deny' | 'pass', reason: string }}
 */
export function decideTool({
  tool,
  input,
  component,
  mode,
  root,
  cwd,
  run,
  isReadyForPullRequest,
  findReviewerProblem,
}) {
  const toRepoPath = (path) => {
    const repoPath = relative(root, toRealPath(resolve(cwd, path)));
    return repoPath.startsWith('..') || isAbsolute(repoPath) ? null : repoPath;
  };

  if (tool === 'SendMessage') {
    return deny('A reviewer must start cold, so an agent is never resumed.');
  }

  if (SUBAGENT_TOOLS.has(tool)) {
    const reviewer = reviewerFor(component);
    if (input.subagent_type !== reviewer) {
      return deny(
        `A build may only start ${reviewer}, so one author answers for all of its code.`,
      );
    }
    const problem = findReviewerProblem(input);
    return problem === null ? allow() : deny(problem);
  }

  if (FILE_TOOLS.has(tool)) {
    const repoPath = toRepoPath(input.file_path ?? input.notebook_path ?? '');
    if (repoPath === null) return pass();
    const access = classifyPath(repoPath, component);
    if (access === 'deny') {
      return deny(`${repoPath} is outside what /implement may change.`);
    }
    if (run === null) {
      return deny(
        'Run preflight.js first: nothing is written until the spec is proven approved and Figma unchanged.',
      );
    }
    // A spec amendment needs no prompt: the build PR shows its diff, flags a
    // contract change, and merging it approves it.
    if (access !== 'ask' || isAmendableSpec(repoPath, component)) {
      return allow();
    }
    return buildKind(component) === 'page' &&
      !repoPath.startsWith(`${project.paths.standards}/`)
      ? ask(
          `${repoPath} is one of the app's settings, which can change how it's checked. Approve this edit?`,
          mode,
        )
      : ask(`${repoPath} is a shared rule. Approve this edit?`, mode);
  }

  if (tool === 'Bash') {
    const {
      commands: parsed,
      directories: parsedDirectories,
      heredocs,
      isUnsafe,
      writesTo,
    } = parseCommand(input.command ?? '');
    const commands = parsed.map(dropAssignments);
    // Work in another checkout, such as a fix branch's worktree, isn't the
    // build's, so the normal permission flow decides it.
    const directories = commands
      .filter(([program]) => program === 'cd')
      .map(([, directory]) => directory ?? '');
    if (
      !isUnsafe &&
      directories.length > 0 &&
      commands[0]?.[0] === 'cd' &&
      directories.every((directory) => toRepoPath(directory) === null)
    ) {
      return pass();
    }
    if (
      run?.staging &&
      commands.some(
        ([program, first, second]) =>
          (program === 'git' && (first === 'commit' || first === 'push')) ||
          (/(^|\/)gh$/.test(program) && first === 'pr' && second === 'create'),
      )
    ) {
      return deny(
        'This is a staging build, so nothing is committed, pushed or opened as a PR.',
      );
    }
    const isPullRequest = commands.some(
      ([program, first, second]) =>
        /(^|\/)gh$/.test(program) && first === 'pr' && second === 'create',
    );
    if (
      !isUnsafe &&
      commands.length === 1 &&
      commands[0].includes(RESET_FLAG) &&
      commands[0][0] === 'node' &&
      commands[0][1] === `${SCRIPTS_DIRECTORY}/check-review.js`
    ) {
      return ask(
        'Reset the review rounds? That gives this build more reviews after it reached its limit.',
        mode,
      );
    }
    if (commands.some((tokens) => tokens.includes(RESET_FLAG))) {
      return deny(
        `Run \`node ${SCRIPTS_DIRECTORY}/check-review.js --component ${component} --reset\` on its own, with no pipe, redirect or other command, so the hook can ask ${project.approver}. Running /implement again also resets the rounds.`,
      );
    }
    if (isPullRequest) {
      if (!input.command.includes('--draft')) {
        return deny('A build only opens draft pull requests.');
      }
      if (!isReadyForPullRequest()) {
        return deny(
          'The gates and the cold review must pass on this exact code before a PR.',
        );
      }
    }
    // A command inside `$(…)` is judged on its own, so it can't hide behind an expected one.
    // An assignment in front can change what a command does, so it's never expected.
    const unexpectedCalls = parsed
      .flatMap((tokens, index) =>
        toSubcommands(tokens).map((subcommand) => ({
          directory: parsedDirectories[index] ?? '',
          subcommand,
        })),
      )
      .filter(({ subcommand }) => !isExpectedCommand(subcommand, component))
      .map(({ directory, subcommand }) => ({
        directory,
        tokens: dropAssignments(subcommand),
      }))
      .filter(({ tokens }) => tokens.length > 0);
    const unexpected = unexpectedCalls.map(({ tokens }) => tokens);
    if (!isUnsafe && unexpected.length === 0) return allow();

    const isProtected = (token, directory = '') => {
      if (token.startsWith('-') || token.includes('://')) return false;
      const path = resolve(cwd, directory, token);
      const repoPath = toRepoPath(path);
      return (
        repoPath !== null &&
        repoPath !== '' &&
        (token.includes('/') || existsSync(path)) &&
        // A shared rule or the spec too: only an edit tool reaches the prompt.
        classifyPath(repoPath, component) !== 'allow'
      );
    };
    // A branch name isn't a path, and a person still approves leaving the branch.
    const writingCalls = unexpectedCalls.filter(({ tokens }) =>
      isWritingCommand(tokens),
    );
    const protectedPath =
      writesTo.find((path) => isProtected(path)) ??
      writingCalls
        .flatMap(({ directory, tokens }) =>
          toPathCandidates(dropInlineScripts(tokens)).filter((token) =>
            isProtected(token, directory),
          ),
        )
        .at(0);
    if (protectedPath !== undefined) {
      return deny(
        `This command can write to a path /implement may not change: ${protectedPath}. Name only paths inside the build, spelled out. Reading one is fine: use a read-only command or the Read tool.`,
      );
    }
    // A script that only names a protected path, such as a heredoc fed to
    // `python3`, runs: the hook can't tell a read from a write, and the scope
    // gate fails any write it made. The build's own records are the exception,
    // since no gate checks them: a script naming one asks.
    const scriptNamesRecords =
      writingCalls.length > 0 &&
      [...writingCalls.flatMap(({ tokens }) => tokens), ...heredocs]
        .flatMap(findPathsInToken)
        .map(toRepoPath)
        .some(
          (path) =>
            path?.startsWith('node_modules/.cache/') &&
            // Its own PR body is prose the build writes.
            classifyPath(path, component) !== 'allow',
        );
    if (scriptNamesRecords) {
      return ask(
        'This script names the build’s own records, which no gate checks. Run it?',
        mode,
      );
    }
    const needsPerson = unexpected.find(
      (tokens) => findPersonReason(tokens) !== null,
    );
    // Anything else stays inside the build: a stray write outside it still
    // fails the scope gate, so a prompt here would only cost the approver time.
    return needsPerson
      ? ask(findPersonReason(needsPerson) ?? '', mode)
      : allow();
  }

  return pass();
}

function isGatesCurrent(cache) {
  const path = resolve(cache, 'gates.json');
  if (!existsSync(path)) return false;
  const { passed, treeHash: hash } = JSON.parse(readFileSync(path, 'utf8'));
  return passed === true && hash === treeHash();
}

/**
 * @param {{ input: Record<string, any>, cache: string }} options
 * @returns {string | null} Why this reviewer may not start, if it may not.
 */
function findReviewerProblem({ input, cache }) {
  if (input.model) return 'The reviewer runs on the model its definition sets.';
  if (!isGatesCurrent(cache)) {
    return 'The gates must pass on this exact code before a review.';
  }
  const state = readReviewState(cache);
  const limit = findReviewLimit(state);
  if (limit) return limit;
  const latest = latestReport(cache);
  if (latest !== null && !isReportRecorded(state, latest)) {
    return `${latest} hasn't been recorded. Run check-review.js before another review, so no failed round goes uncounted.`;
  }
  const promptPath = resolve(cache, 'reviewer-prompt.txt');
  if (!existsSync(promptPath)) return 'Run implement-ledger.js first.';
  return input.prompt?.trim() === readFileSync(promptPath, 'utf8').trim()
    ? null
    : 'Give the reviewer exactly the prompt implement-ledger.js wrote, and nothing else, so it stays cold.';
}

function handleReview({ input, component }) {
  const { cache } = componentPaths(component);
  mkdirSync(resolve(cache), { recursive: true });
  const message = readReport(input);
  if (!message) {
    // Says the hook ran and found nothing, which `check-review.js` reports.
    writeFileSync(
      resolve(cache, REVIEW_HOOK_ERROR),
      `The reviewer's hook ran, but found no report. It received: ${Object.keys(input).join(', ')}.`,
    );
    return;
  }
  writeFileSync(resolve(cache, nextReport(cache)), message);
  processLatestReport(component);
}

function respondToPreToolUse({ decision, reason }) {
  if (decision === 'pass') return;
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: decision,
        permissionDecisionReason: reason,
      },
    }),
  );
}

function recordApproval(file, cache) {
  const approvals = readApprovals(cache);
  approvals[file] = hashFile(file);
  mkdirSync(resolve(cache), { recursive: true });
  writeFileSync(
    resolve(cache, 'approvals.json'),
    JSON.stringify(approvals, null, 2),
  );
}

/**
 * The fast loop: what can be judged from one file, straight after an edit. The
 * file can be unfinished, so a token the spec wants but it lacks isn't a problem yet.
 * A style sheet is also linted, by `lintStyleSheet` in `handlePost`.
 *
 * @param {{ file: string, source: string, expected: Set<string>, manifestTokens: Record<string, unknown> }} options
 * @returns {string[]}
 */
export function checkEditedFile({ file, source, expected, manifestTokens }) {
  const sources = { [file]: source };
  const isExample = isExampleFile(file);
  return [
    ...checkTokensExist({ sources, manifestTokens }),
    ...checkSuppressions({ sources }),
    ...(isExample
      ? []
      : [...new Set(source.match(SYSTEM_TOKEN) ?? [])]
          .filter((token) => !expected.has(token))
          .map((token) => `${file} uses ${token}, which isn't in the spec.`)),
    ...(!isExample && /\.tsx?$/.test(file)
      ? checkInlineStyles({ sources })
      : []),
  ];
}

/**
 * A page's fast loop. A page has no token table, so any real token goes, and it
 * may set custom properties inline from its content, but never a raw color.
 *
 * @param {{ file: string, source: string, manifestTokens: Record<string, unknown> }} options
 * @returns {string[]}
 */
export function checkEditedPageFile({ file, source, manifestTokens }) {
  const sources = { [file]: source };
  return [
    ...checkTokensExist({ sources, manifestTokens }),
    ...checkSuppressions({ sources }),
    ...(!isExampleFile(file) && /\.(?:[cm]?js|tsx?)$/.test(file)
      ? checkRawColors({ sources })
      : []),
  ];
}

function handlePost({ input, component, mode }) {
  const path = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
  if (!path) return;
  const file = relative(process.cwd(), toRealPath(resolve(input.cwd, path)));
  const access = classifyPath(file, component);
  const { spec, cache } = componentPaths(component);

  // Only an edit that got past the prompt reaches here.
  if (
    access === 'ask' &&
    PROMPTING_MODES.has(mode) &&
    !isAmendableSpec(file, component)
  ) {
    recordApproval(file, cache);
    return;
  }
  const isPage = buildKind(component) === 'page';
  if (
    !file.startsWith(
      `${isPage ? project.pages.app : componentHome(component).root}/`,
    ) ||
    access !== 'allow' ||
    !existsSync(resolve(file))
  ) {
    return;
  }

  const source = readFileSync(resolve(file), 'utf8');
  const manifestTokens = JSON.parse(
    readFileSync(resolve(MANIFEST), 'utf8'),
  ).tokens;
  if (isPage) {
    const problems = [
      ...checkEditedPageFile({ file, source, manifestTokens }),
      ...(file.endsWith('.css')
        ? lintStyleSheet({
            file,
            source,
            root: process.cwd(),
            packageRoot: project.pages.app,
          })
        : []),
    ];
    if (problems.length > 0) {
      console.log(
        JSON.stringify({ decision: 'block', reason: problems.join('\n') }),
      );
    }
    return;
  }
  const problems = [
    ...checkEditedFile({
      file,
      source,
      expected: expectedTokens(parseSpec(readFileSync(resolve(spec), 'utf8'))),
      manifestTokens,
    }),
    ...(file.endsWith('.css')
      ? lintStyleSheet({ file, source, root: process.cwd() })
      : []),
  ];
  if (problems.length > 0) {
    console.log(
      JSON.stringify({ decision: 'block', reason: problems.join('\n') }),
    );
  }
}

function hasComponentFolder(component) {
  // A page's code spreads over the app, so its build starts at preflight.
  if (buildKind(component) === 'page') {
    return readRun(componentPaths(component).cache) !== null;
  }
  const directory = resolve(componentHome(component).root);
  return (
    existsSync(directory) &&
    readdirSync(directory).some(
      (entry) =>
        toComponentFolderKey(entry) === toComponentFolderKey(component),
    )
  );
}

function handleStop({ input, component }) {
  if (READ_ONLY_AGENTS.has(input.agent_type)) return;
  const { cache } = componentPaths(component);
  if (!hasComponentFolder(component) || isGatesCurrent(cache)) return;

  const pausePath = resolve(cache, 'paused.json');
  const pause = existsSync(pausePath)
    ? JSON.parse(readFileSync(pausePath, 'utf8'))
    : null;
  if (pause?.treeHash === treeHash()) {
    console.log(
      JSON.stringify({
        systemMessage: `/implement paused with the gates not passing: ${pause.reason}`,
      }),
    );
    return;
  }
  // One push back, never a loop: the warning below still reaches the approver.
  console.log(
    JSON.stringify(
      input.stop_hook_active
        ? {
            systemMessage:
              '/implement stopped without passing gates and without saying why.',
          }
        : {
            decision: 'block',
            reason: `The gates haven't passed on this code. Run run-gates.js, or if you need ${project.approver}, run: node .claude/skills/implement/scripts/implement-hooks.js pause --reason "<why>"`,
          },
    ),
  );
}

function handlePause(argv) {
  const { values } = parseArgs({
    args: argv,
    options: { reason: { type: 'string' } },
  });
  const { output: branch } = git(['branch', '--show-current']);
  const component = branch.match(IMPLEMENT_BRANCH)?.[1];
  if (!component || !values.reason) {
    throw new Error(
      'Usage, on a build branch: implement-hooks.js pause --reason <why>',
    );
  }
  const { cache } = componentPaths(component);
  mkdirSync(resolve(cache), { recursive: true });
  writeFileSync(
    resolve(cache, 'paused.json'),
    JSON.stringify({ treeHash: treeHash(), reason: values.reason }),
  );
  console.log(`Paused: ${values.reason}`);
}

// The approver's own `/implement <component>`, as typed or as Claude Code expands it.
const IMPLEMENT_PROMPTS = [
  /^\s*\/implement\s+([a-z][a-z0-9-]*)(?=\s|$)/,
  /<command-name>\/implement<\/command-name>\s*<command-args>\s*([a-z][a-z0-9-]*)/,
];

/**
 * The component a prompt runs /implement for, if it does.
 *
 * @param {unknown} prompt
 * @returns {string | null}
 */
export function parseImplementPrompt(prompt) {
  if (typeof prompt !== 'string') return null;
  for (const pattern of IMPLEMENT_PROMPTS) {
    const component = prompt.match(pattern)?.[1];
    if (component) return component;
  }
  return null;
}

/**
 * Each /implement the approver runs is their approval of a fresh set of review
 * rounds, so it resets them. Only a person's prompt reaches this hook, so the
 * author can't give itself more rounds.
 *
 * @param {{ prompt?: unknown }} input
 */
function handlePrompt(input) {
  const component = parseImplementPrompt(input.prompt);
  if (!component) return;
  const { output: root } = git(['rev-parse', '--show-toplevel']);
  process.chdir(root);
  if (resetReviewRounds(componentPaths(component).cache)) {
    console.log(
      `A new /implement run: ${component}'s review rounds were reset.`,
    );
  }
}

function main() {
  const [event, ...rest] = process.argv.slice(2);
  if (event === 'pause') {
    handlePause(rest);
    return;
  }

  const input = JSON.parse(readFileSync(0, 'utf8'));
  process.chdir(input.cwd);
  if (event === 'prompt') {
    handlePrompt(input);
    return;
  }
  const { output: branch } = git(['branch', '--show-current']);
  const component = branch.match(IMPLEMENT_BRANCH)?.[1];
  if (!component) return;

  const { output: root } = git(['rev-parse', '--show-toplevel']);
  const cwd = input.cwd;
  process.chdir(root);
  const mode = input.permission_mode;

  if (event === 'pre') {
    const decided = decideTool({
      tool: input.tool_name,
      input: input.tool_input ?? {},
      component,
      mode,
      root: process.cwd(),
      cwd,
      run: readRun(componentPaths(component).cache),
      isReadyForPullRequest: () => {
        const { cache } = componentPaths(component);
        return (
          isGatesCurrent(cache) &&
          hasPassingReview(readReviewState(cache), treeHash())
        );
      },
      findReviewerProblem: (toolInput) =>
        findReviewerProblem({
          input: toolInput,
          cache: componentPaths(component).cache,
        }),
    });
    // Each prompt and denial is friction the conformance record measures.
    if (decided.decision === 'ask' || decided.decision === 'deny') {
      appendEntry(componentPaths(component).cache, HOOK_EVENTS_FILE, {
        at: new Date().toISOString(),
        decision: decided.decision,
        tool: input.tool_name,
        reason: decided.reason.slice(0, 160),
      });
    }
    respondToPreToolUse(decided);
  } else if (event === 'post') {
    handlePost({ input, component, mode });
  } else if (event === 'stop') {
    handleStop({ input, component });
  } else if (event === 'review') {
    handleReview({ input, component });
  } else {
    throw new Error(`Unknown hook event: ${event}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    // Exit code 2 blocks: a guard that crashes must never wave a call through.
    // Elsewhere it would trap the session or a finished reviewer.
    console.error(`implement-hooks: ${error.message}`);
    process.exitCode = process.argv[2] === 'pre' ? 2 : 1;
  }
}
