import { homedir, tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';

/*
 ** Reads a shell command the way the shell would, so a guard can judge what it
 ** runs and not what its text mentions. Used by /implement's and /pr's hooks.
 */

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
 * @returns {{ commands: string[][], directories: string[], heredocs: string[], isUnclosed: boolean, isUnsafe: boolean, substitutionIndex: number, writesTo: string[] }} `directories` holds the folder each command runs in, relative to the start (`''`) or absolute; `substitutionIndex` is where the first `$(…)` or backtick the shell would run starts, or -1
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
  let substitutionIndex = -1;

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
    // In double quotes a backslash only escapes these, and the rest keep it.
    if (quote === '"' && character === '\\' && /["\\$`\n]/.test(next ?? '')) {
      if (next !== '\n') token += next;
      index += 1;
      continue;
    }
    if (character === '`' || (character === '$' && next === '(')) {
      if (substitutionIndex === -1) substitutionIndex = index;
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
    isUnclosed: quote !== null,
    isUnsafe: isUnsafe || quote !== null,
    substitutionIndex,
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
