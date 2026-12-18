import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { recordGateRun, scoreDirectory } from './build-evals.js';
import { project } from './project.js';
import { parseSpec } from './spec.js';
import {
  buildKind,
  changedFiles,
  componentHome,
  componentPaths,
  fileHashes,
  readRun,
  treeHash,
} from './verification.js';

const OUTPUT_TAIL_LINES = 40;
const IMPLEMENT_SCRIPTS = '.claude/skills/implement/scripts';
const SOURCE_FILE = /\.(ts|tsx)$/;

/** Removes terminal colors, so a saved log stays readable to a reviewer. */
const stripColors = (text) => text.replace(/\u001b\[[0-9;]*m/g, '');

/**
 * Every gate runs, even after a failure, so one attempt reports every problem.
 *
 * @param {{ name: string, command: string }[]} gates
 * @param {(command: string) => { status: number | null, output: string }} run
 */
export function runGates(gates, run) {
  return gates.map(({ name, command }) => {
    const { status, output } = run(command);
    return {
      name,
      command,
      passed: status === 0,
      tail: stripColors(output)
        .trim()
        .split('\n')
        .slice(-OUTPUT_TAIL_LINES)
        .join('\n'),
    };
  });
}

/**
 * The other component folders whose code or stories import this one, so a
 * change to its DOM is tested where it's composed too (CopyButton's stories
 * once broke on Button's nesting).
 *
 * @param {{ folder: string, roots?: string[] }} options
 * @returns {string[]}
 */
export function findDependents({
  folder,
  roots = [project.paths.components, project.paths.internalComponents],
}) {
  const importsIt = new RegExp(
    `from '(?:\\.\\./|@package-components/|@package-internal/components/)${folder}['/]`,
  );
  const dependents = new Set();
  for (const root of roots) {
    if (!existsSync(resolve(root))) continue;
    for (const entry of readdirSync(resolve(root), { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === folder) continue;
      const directory = resolve(root, entry.name);
      const isDependent = readdirSync(directory).some(
        (file) =>
          SOURCE_FILE.test(file) &&
          importsIt.test(readFileSync(resolve(directory, file), 'utf8')),
      );
      if (isDependent) dependents.add(entry.name);
    }
  }
  return [...dependents].sort();
}

/**
 * The default gates are the fast loop: the spec checks, lint and format on the
 * component's own files, and its own tests and stories. When those pass, CI
 * runs everything else on the PR (repo-wide lint and types, every other suite,
 * the build, the dependents' stories and the skills' own tests), because
 * repeating it on a laptop is what made a build take an hour. `isFull` adds the
 * repo-wide checks back, for the approver or a final pass.
 *
 * @param {{ component: string, base: string, scripts?: string, folder?: string, dependents?: string[], isFull?: boolean }} options `scripts` is the calling skill's folder, which provides `preflight.js --approval-only`, `check-component.js` and, for a page, `check-page.js`. `folder` is the component's folder, and `dependents` the folders that import it. Dependents' stories run only with `isFull`.
 * @returns {{ name: string, command: string }[]}
 */
export function listGates({
  component,
  base,
  scripts = IMPLEMENT_SCRIPTS,
  folder = component,
  dependents = [],
  isFull = false,
}) {
  const isPage = buildKind(component) === 'page';
  const filters = [folder, ...(isFull ? dependents : [])].join(' ');
  const isFast = !isFull && !isPage;
  const { root } = isFast ? componentHome(component) : { root: '' };
  const packageRoot = project.paths.componentsPackage;
  const folderInPackage = `${root.slice(packageRoot.length + 1)}/${folder}`;
  return [
    {
      name: 'approval',
      command: `node ${scripts}/preflight.js --component ${component} --approval-only`,
    },
    // A page has no component folder or API, so its own check holds it.
    isPage
      ? {
          name: 'page',
          command: `node ${scripts}/check-page.js --page ${component} --base ${base}`,
        }
      : {
          name: 'component',
          command: `node ${scripts}/check-component.js --component ${component} --base ${base}`,
        },
    isFast
      ? {
          name: 'lint',
          // Only this component's files, so it takes seconds, not the repo.
          command: `pnpm --filter ${project.packages.components} exec eslint ${folderInPackage} --max-warnings 0 && pnpm --filter ${project.packages.components} exec stylelint "${folderInPackage}/**/*.css" --max-warnings 0 --allow-empty-input`,
        }
      : {
          name: 'lint and types',
          // `--continue`, so one failed task can't hide the others.
          command: 'pnpm turbo run lint check-types --ui=stream --continue',
        },
    ...(isFast
      ? [
          {
            name: 'types',
            // The component package only: the stories and tests live in it.
            command: `pnpm --filter ${project.packages.components} check-types`,
          },
        ]
      : []),
    ...(isPage
      ? [
          {
            name: 'tests',
            command: `pnpm --filter ${project.pages.package} test`,
          },
        ]
      : [
          {
            name: 'tests',
            command: `pnpm --filter ${project.packages.components} test --passWithNoTests ${folder}`,
          },
          {
            name: 'stories',
            command: `pnpm --filter ${project.packages.storybook} test ${filters}`,
          },
        ]),
    {
      name: 'format',
      command: isFast
        ? `pnpm exec prettier --check ${root}/${folder} ${project.paths.specs}/${component}`
        : 'pnpm format:check',
    },
  ];
}

/**
 * A change to Markdown alone, such as a spec amendment, can't break lint,
 * types or tests, so after a pass only the checks that read Markdown run again.
 * A change the file hash can't see, a comment or Prettier's layout, reruns only
 * the approval and scope checks.
 *
 * @param {{ gates: { name: string, command: string }[], changed: string[] | null }} options `changed` lists the files changed since the last pass, or is `null` when nothing has passed.
 * @returns {{ gates: { name: string, command: string }[], carried: string[] }}
 */
export function selectGates({ gates, changed }) {
  if (changed === null) return { gates, carried: [] };
  // Nothing changed that the hash sees (a comment or a format change): only the
  // cheap spec and scope checks run again, and everything else is kept.
  const isUnchanged = changed.length === 0;
  const markdownOnly = changed.every((file) => file.endsWith('.md'));
  if (!isUnchanged && !markdownOnly) return { gates, carried: [] };
  const rerun = new Set(
    isUnchanged
      ? ['approval', 'component', 'page']
      : ['approval', 'component', 'page', 'format'],
  );
  return {
    gates: gates.filter(({ name }) => rerun.has(name)),
    carried: gates
      .filter(({ name }) => !rerun.has(name))
      .map(({ name }) => name),
  };
}

export function main({
  skill = 'implement',
  scripts = IMPLEMENT_SCRIPTS,
} = {}) {
  const { values } = parseArgs({
    options: {
      component: { type: 'string' },
      full: { type: 'boolean', default: false },
    },
  });
  if (!values.component)
    throw new Error('Usage: run-gates.js --component <name> [--full]');

  const paths = componentPaths(values.component, skill);
  const run = readRun(paths.cache);
  if (run === null) throw new Error('Run preflight.js first.');

  const isPage = buildKind(values.component) === 'page';
  const folder = isPage
    ? values.component
    : parseSpec(readFileSync(resolve(paths.spec), 'utf8')).meta.component;
  const gatesPath = resolve(paths.cache, 'gates.json');
  const previous = existsSync(gatesPath)
    ? JSON.parse(readFileSync(gatesPath, 'utf8'))
    : null;

  const before = treeHash();
  const files = fileHashes();
  const passedFiles = previous?.passedFiles ?? null;
  const { gates: selected, carried } = selectGates({
    gates: listGates({
      component: values.component,
      base: run.base,
      scripts,
      folder,
      dependents: isPage || !values.full ? [] : findDependents({ folder }),
      isFull: values.full,
    }),
    changed: passedFiles === null ? null : changedFiles(passedFiles, files),
  });
  const gates = runGates(selected, (command) => {
    const result = spawnSync(command, { shell: true, encoding: 'utf8' });
    return { status: result.status, output: result.stdout + result.stderr };
  });
  const hash = treeHash();
  const passed = before === hash && gates.every((gate) => gate.passed);

  mkdirSync(resolve(paths.cache), { recursive: true });
  writeFileSync(
    gatesPath,
    JSON.stringify(
      {
        treeHash: hash,
        passed,
        gates,
        carried,
        // The files as they were at the last pass, kept through a failure.
        passedFiles: passed ? files : passedFiles,
      },
      null,
      2,
    ),
  );

  // For the conformance log: the first run is the first draft. It reads the
  // code and writes only to the cache, so the hash above still holds.
  // A page has no component folder, so its record scores the app.
  const directory = isPage
    ? project.pages.app
    : `${componentHome(values.component).root}/${folder}`;
  const score = scoreDirectory({ directory });
  recordGateRun({
    cache: paths.cache,
    gateRun: {
      at: new Date().toISOString(),
      passed,
      failedGates: gates
        .filter((gate) => !gate.passed)
        .map((gate) => gate.name),
      score,
    },
  });

  for (const gate of gates) {
    console.log(`${gate.passed ? 'PASS' : 'FAIL'}: ${gate.name}`);
    if (!gate.passed) console.log(gate.tail);
  }
  for (const name of carried) {
    console.log(`KEPT: ${name}, because only Markdown changed since it passed`);
  }
  if (before !== hash)
    console.log('FAIL: reviewed files changed while the gates ran.');
  console.log(
    `SCORE: ${score ? `${score.passed} of ${score.applicable} rules met` : 'not measured'}`,
  );
  console.log(`GATES: ${passed ? 'PASS' : 'FAIL'} ${hash}`);
  if (!passed) process.exitCode = 1;
}
