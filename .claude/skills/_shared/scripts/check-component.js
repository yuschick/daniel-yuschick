import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { APPROVAL_REF, TOKEN_REFERENCE, project } from './project.js';
import { isInternalSpec, outOfScopeItems, parseSpec } from './spec.js';
import { checkApiTypes } from './check-api.js';
import {
  classifyPath,
  componentHome,
  componentPaths,
  git,
  hashFile,
  readApprovals,
} from './verification.js';

const SYSTEM_TOKEN = TOKEN_REFERENCE;
const INLINE_STYLE = /\bstyle\s*=\s*\{|\bstyle\s*:|\.style\b/;
const RAW_COLOR =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;
const SUPPRESSION =
  /(eslint-disable(?:-next-line|-line)?|stylelint-disable(?:-next-line|-line)?|@ts-expect-error|@ts-ignore)\b/g;
// GEN-01's path to resolution: a TODO or a tracking issue. Kept identical to
// TRACKED in @dy/evals and RESOLUTION in @dy/configs' dy/suppression-resolution
const RESOLUTION = /\bTODO\b|#\d+|\/issues\/\d+/;
const STORY_EXPORT = /^export const ([A-Z]\w*)\b/gm;
const MANIFEST = project.paths.tokensManifest;

const dataRows = (section) => section?.rows.slice(1) ?? [];

/**
 * The tokens a component must use: every Figma row whose property and token
 * aren't out of scope, plus the additional tokens. Exact in both directions, so
 * a missing token and an invented one both fail. A token that starts an Out of
 * scope Item is design-only, such as a focus ring radius that code draws with `outline`, so
 * the CSS must not use it either.
 *
 * @param {{ sections: Map<string, { text: string[], rows: string[][] }> }} spec
 * @returns {Set<string>}
 */
export function expectedTokens({ sections }) {
  const outOfScope = outOfScopeItems(sections.get('Out of scope'));
  // Only an Item that starts with the name in backticks counts, so prose that
  // names a used token can't silently drop it, and a token can't drop a longer
  // one it prefixes.
  const isOutOfScope = (name) =>
    outOfScope.some((item) => item.startsWith(`\`${name}\``));
  const tokens = new Set();
  // A part with its own Figma component has its own table, `Figma tokens: <part>`.
  const tokenRows = [...sections]
    .filter(
      ([name]) => name === 'Figma tokens' || name.startsWith('Figma tokens: '),
    )
    .flatMap(([, section]) => dataRows(section));
  for (const [, property, , token] of tokenRows) {
    if (
      token.startsWith(project.tokens.prefix) &&
      !isOutOfScope(property) &&
      !isOutOfScope(token)
    ) {
      tokens.add(token);
    }
  }
  for (const [token] of dataRows(sections.get('Additional tokens'))) {
    tokens.add(token);
  }
  return tokens;
}

/**
 * @param {{ expected: Set<string>, css: string }} options
 * @returns {string[]}
 */
export function checkTokens({ expected, css }) {
  const used = new Set(css.match(SYSTEM_TOKEN) ?? []);
  return [
    ...[...expected]
      .filter((token) => !used.has(token))
      .map((token) => `CSS doesn't use the spec's token ${token}.`),
    ...[...used]
      .filter((token) => !expected.has(token))
      .map((token) => `CSS uses ${token}, which isn't in the spec.`),
  ];
}

/**
 * Stories and tests may show any real token, but not one that doesn't exist.
 *
 * @param {{ sources: Record<string, string>, manifestTokens: Record<string, unknown> }} options
 * @returns {string[]}
 */
export function checkTokensExist({ sources, manifestTokens }) {
  return Object.entries(sources).flatMap(([file, source]) =>
    [...new Set(source.match(SYSTEM_TOKEN) ?? [])]
      .filter((token) => !(token.slice(2) in manifestTokens))
      .map((token) => `${file} uses ${token}, which doesn't exist.`),
  );
}

/**
 * Styling belongs in the CSS module, where Stylelint and the token check can see it.
 *
 * @param {{ sources: Record<string, string> }} options
 * @returns {string[]}
 */
export function checkInlineStyles({ sources }) {
  return Object.entries(sources).flatMap(([file, source]) => [
    ...source
      .split('\n')
      .flatMap((line, index) =>
        INLINE_STYLE.test(line)
          ? [`${file}:${index + 1} sets an inline style. Styles belong in CSS.`]
          : [],
      ),
    ...checkRawColors({ sources: { [file]: source } }),
  ]);
}

/**
 * CSS-01 in scripts, where Stylelint can't see a color. A page may set custom
 * properties inline from its content, so pages run only this half.
 *
 * @param {{ sources: Record<string, string> }} options
 * @returns {string[]}
 */
export function checkRawColors({ sources }) {
  return Object.entries(sources).flatMap(([file, source]) =>
    source
      .split('\n')
      .flatMap((line, index) =>
        RAW_COLOR.test(line)
          ? [`CSS-01: ${file}:${index + 1} hardcodes a color. Use a token.`]
          : [],
      ),
  );
}

/** Reads a directive's comment: to its closing marker if it has one, otherwise to the line's end. */
function readDirective(source, start) {
  const lineStart = source.lastIndexOf('\n', start) + 1;
  const isBlock = source.slice(lineStart, start).includes('/*');
  const end = source.indexOf(isBlock ? '*/' : '\n', start);
  return source.slice(start, end === -1 ? undefined : end);
}

/**
 * GEN-01: the exact rule, why it's bypassed, and a path to resolving it: a
 * TODO or a tracking issue.
 *
 * @param {{ sources: Record<string, string> }} options
 * @returns {string[]}
 */
export function checkSuppressions({ sources }) {
  const errors = [];
  for (const [file, source] of Object.entries(sources)) {
    for (const match of source.matchAll(SUPPRESSION)) {
      const location = `${file}:${source.slice(0, match.index).split('\n').length}`;
      const directive = match[1];
      if (directive === '@ts-ignore') {
        errors.push(
          `GEN-01: ${location} uses @ts-ignore. Use @ts-expect-error.`,
        );
        continue;
      }
      const [target, ...reason] = readDirective(source, match.index)
        .slice(directive.length)
        .split(' -- ');
      const explanation = reason.join(' -- ').trim();
      if (directive !== '@ts-expect-error' && target.trim() === '') {
        errors.push(`GEN-01: ${location} doesn't name the rule it suppresses.`);
      }
      if (explanation === '') {
        errors.push(`GEN-01: ${location} doesn't explain its suppression.`);
      } else if (!RESOLUTION.test(explanation)) {
        errors.push(
          `GEN-01: ${location} doesn't give a TODO or a tracking issue.`,
        );
      }
    }
  }
  return errors;
}

/**
 * @param {{ name: string, files: string[], indexSource: string, specText: string, storySource: string }} options
 * @returns {string[]}
 */
export function checkStructure({
  name,
  files,
  indexSource,
  specText,
  storySource,
}) {
  const errors = [];
  for (const suffix of ['.tsx', '.types.ts', '.module.css', '.stories.tsx']) {
    if (!files.includes(`${name}${suffix}`)) {
      errors.push(`FS-04: ${name}${suffix} is missing.`);
    }
  }
  if (!files.includes('index.ts')) errors.push('FS-04: index.ts is missing.');
  for (const file of files) {
    if (file === `${name}.test.ts` || file === `${name}.test.tsx`) {
      errors.push(`FS-05: ${file} must be a Storybook test.`);
    }
  }

  // RX-09: a stateless component's logic is `use[Name]` when it calls a hook,
  // and `get[Name]Props` when it calls none. Both get the same checks. A
  // stateful component, one with a `store` prop in its API, is the exception:
  // its `use[Name]` is the public hook, so index.ts must export it.
  const isStateful = /^\|\s*`?store`?\s*\|/m.test(specText);
  if (isStateful && !files.includes(`use${name}.ts`)) {
    errors.push(
      `RX-09: a stateful component needs its public hook, use${name}.ts.`,
    );
  }
  for (const logic of [`use${name}`, `get${name}Props`]) {
    if (!files.includes(`${logic}.ts`)) continue;
    if (!files.includes(`${logic}.test.ts`)) {
      errors.push(`FS-05: ${logic}.test.ts is missing.`);
    }
    const isPublicHook = isStateful && logic === `use${name}`;
    const isExported = new RegExp(`\\b${logic}\\b`).test(indexSource);
    if (isPublicHook && !isExported) {
      errors.push(
        `RX-09: ${logic} is a stateful component's public hook, so index.ts must export it.`,
      );
    }
    if (
      !isPublicHook &&
      isExported &&
      specText.includes('not exported from `index.ts`')
    ) {
      errors.push(`RX-09: ${logic} must not be exported from index.ts.`);
    }
  }
  if (/export \*/.test(indexSource) || /export default/.test(indexSource)) {
    errors.push('RX-04: index.ts must use explicit named exports.');
  }
  if (
    !/export const Conformance\b/.test(storySource) ||
    !storySource.includes('checkConformance(')
  ) {
    errors.push(
      'The stories need a Conformance story that calls checkConformance.',
    );
  }
  // /spec skips a built component's stories when a re-spec changes its facts;
  // the rebuild is what makes them pass again, so it can't ship with the skip.
  if (/['"]!test['"]/.test(storySource)) {
    errors.push(
      "The stories still skip tests with '!test'. Remove the tag: this build is what makes them pass.",
    );
  }
  return errors;
}

/**
 * A public component is exported from both public barrels. An internal one is
 * exported from the internal barrel only, so a consumer can't import it. That
 * looks for the whole name, because `TextField` contains `Field`.
 *
 * @param {{ name: string, isInternal: boolean, readSource: (file: string) => string }} options
 * @returns {string[]}
 */
export function checkExports({ name, isInternal, readSource }) {
  const { barrels, components, entry, internalBarrel } = project.paths;
  if (isInternal) {
    const wholeName = new RegExp(`\\b${name}\\b`);
    return [
      ...(readSource(internalBarrel).includes(`'./${name}'`)
        ? []
        : [`${internalBarrel} doesn't export ${name}.`]),
      ...barrels
        .filter((barrel) => wholeName.test(readSource(barrel)))
        .map(
          (barrel) =>
            `${barrel} names ${name}, which is internal: only ${internalBarrel} may export it.`,
        ),
    ];
  }
  const barrel = `${components}/index.ts`;
  return [
    ...(readSource(barrel).includes(`'./${name}'`)
      ? []
      : [`${barrel} doesn't export ${name}.`]),
    ...(readSource(entry).includes(name)
      ? []
      : [`${entry} doesn't export ${name}.`]),
  ];
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A boolean or number default is written bare in the signature, not quoted. */
const isBareLiteral = (value) =>
  value === 'true' || value === 'false' || /^-?\d+(\.\d+)?$/.test(value);

/**
 * Whether the signature sets `prop` to `defaultValue`. A string default is
 * quoted (`size = 'm'`), and a boolean or number is bare (`isOpen = false`).
 * Any other default, such as `document.body`, is a fallback the component
 * resolves itself, so the prop stays `undefined` in the signature with the
 * comment RX-03 asks for, `Intentionally `undefined` by default`, directly above it.
 */
function hasDefault({ prop, defaultValue, source }) {
  if (isBareLiteral(defaultValue)) {
    return source.includes(`${prop} = ${defaultValue}`);
  }
  if (source.includes(`${prop} = '${defaultValue}'`)) return true;
  return new RegExp(
    `//\\s*Intentionally \`undefined\` by default[^\\n]*\\n\\s*${escapeRegExp(prop)},`,
  ).test(source);
}

/**
 * Each default sits in the signature (RX-03). The compiler proves the rest of
 * the API, in `check-api.js`.
 *
 * @param {{ sections: Map<string, { rows: string[][] }>, source: string }} options
 * @returns {string[]}
 */
export function checkDefaults({ sections, source }) {
  return dataRows(sections.get('API'))
    .map(([prop, , , rawDefault]) => [prop, rawDefault.replaceAll('`', '')])
    .filter(
      ([prop, defaultValue]) =>
        !prop.startsWith('...') &&
        defaultValue !== '-' &&
        !hasDefault({ prop, defaultValue, source }),
    )
    .map(([prop, defaultValue]) =>
      isBareLiteral(defaultValue)
        ? `RX-03: ${prop} must default to ${defaultValue} in the signature.`
        : `RX-03: ${prop} must default to '${defaultValue}' in the signature, or stay undefined under an "Intentionally \`undefined\` by default" comment when the component resolves the fallback.`,
    );
}

const hasArgTypeRow = ({ prop, storySource }) =>
  new RegExp(`['"]?${prop}['"]?\\s*:\\s*createArgType\\(`).test(storySource);

/** The top-level keys of the first `args` block, which is the story meta's. */
function readMetaArgs(storySource) {
  const start = storySource.match(/\bargs:\s*\{/);
  if (!start) return [];
  const keys = [];
  let depth = 1;
  let index = start.index + start[0].length;
  for (; depth > 0 && index < storySource.length; index += 1) {
    const character = storySource[index];
    if ('{[('.includes(character)) depth += 1;
    if ('}])'.includes(character)) depth -= 1;
    const key =
      depth === 1 &&
      storySource.slice(index + 1).match(/^\s*['"]?([\w-]+)['"]?:/);
    if (key && /[{,]|\s/.test(character)) keys.push(key[1]);
  }
  return [...new Set(keys)];
}

/**
 * FS-07: every prop in the spec has a row in the props table, and the component
 * keeps its Documentation page.
 *
 * @param {{ sections: Map<string, { rows: string[][] }>, storySource: string }} options
 * @returns {string[]}
 */
export function checkPropTable({ sections, storySource }) {
  const errors = dataRows(sections.get('API')).flatMap(([prop]) => {
    if (prop.startsWith('...')) {
      return storySource.includes('createAdditionalTableGroups(')
        ? []
        : [`FS-07: the stories need createAdditionalTableGroups for ${prop}.`];
    }
    return hasArgTypeRow({ prop, storySource })
      ? []
      : [`FS-07: the props table has no createArgType row for ${prop}.`];
  });
  if (storySource.includes('!autodocs')) {
    errors.push("FS-07: the stories can't opt out of the Documentation page.");
  }
  for (const arg of readMetaArgs(storySource)) {
    if (!hasArgTypeRow({ prop: arg, storySource })) {
      errors.push(
        `FS-07: the meta's args set ${arg}, which has no createArgType row, so it shows ungrouped.`,
      );
    }
  }
  return errors;
}

/**
 * FS-07: every story says what it shows. Storybook reads the comment above a
 * story's export as its description.
 *
 * @param {{ storySource: string }} options
 * @returns {string[]}
 */
export function checkStoryDescriptions({ storySource }) {
  const stories = [...storySource.matchAll(STORY_EXPORT)];
  return [
    ...(stories[0]?.[1] === 'Default'
      ? []
      : ['FS-07: the first story exported must be Default.']),
    ...stories
      .filter(
        ({ index }) => !storySource.slice(0, index).trimEnd().endsWith('*/'),
      )
      .map(
        ([, name]) => `FS-07: the story ${name} has no description comment.`,
      ),
  ];
}

/**
 * A11Y-14: a component that follows a WAI-ARIA pattern is keyboard operated, so
 * its stories have to use the keyboard.
 *
 * @param {{ specText: string, storySource: string }} options
 * @returns {string[]}
 */
export function checkKeyboardStories({ specText, storySource }) {
  return specText.includes('WAI-ARIA pattern') &&
    !/userEvent\.(?:tab|keyboard)\(/.test(storySource)
    ? [
        'A11Y-14: the spec names a WAI-ARIA pattern, but no story uses the keyboard.',
      ]
    : [];
}

/**
 * @param {{ changedFiles: string[], component: string, spec: string, facts: string | null, isApproved: (file: string) => boolean, kind?: 'component' | 'page' }} options `facts` is null for a page, which has none.
 * @returns {string[]}
 */
export function checkScope({
  changedFiles,
  component,
  spec,
  facts,
  isApproved,
  kind = 'component',
}) {
  const errors = [];
  for (const file of changedFiles) {
    // A conformance record is /pr's, committed by its script, not the build's
    if (file.startsWith(`${project.paths.evalsLog}/`)) continue;
    const access = classifyPath(file, component, kind);
    // A part's facts sit beside the root's, so every facts file in the folder is Figma's.
    if (
      facts !== null &&
      (file === facts ||
        (file.endsWith('.facts.json') && dirname(file) === dirname(facts)))
    ) {
      errors.push(
        `${file} holds the Figma facts: change them in Figma and rerun /spec, never here.`,
      );
    } else if (file === spec && !isApproved(file)) {
      errors.push(
        `${file} changed without ${project.approver}'s approval. An editorial change needs no approval, but one that changes the spec's contract needs theirs at the prompt.`,
      );
    } else if (file === spec) {
      continue;
    } else if (access === 'deny') {
      errors.push(`${file} is outside the build's scope.`);
    } else if (access === 'ask' && !isApproved(file)) {
      errors.push(
        `${file} is ${kind === 'page' ? 'a shared rule, a page spec or an app setting' : 'a shared rule'}, changed without human approval. Only ${project.approver} can approve it, when prompted.`,
      );
    }
  }
  return errors;
}

/** Only untracked files at the root are exempt: they're personal notes, never part of a build. */
export function changedSince(base) {
  const committed = git(['diff', '--name-only', `${base}...HEAD`]).output;
  const working = git(['diff', '--name-only', 'HEAD']).output;
  const untracked = git(['ls-files', '--others', '--exclude-standard'])
    .output.split('\n')
    .filter((file) => file.includes('/'));
  return [
    ...new Set(
      [...committed.split('\n'), ...working.split('\n'), ...untracked].filter(
        Boolean,
      ),
    ),
  ];
}

export const isExampleFile = (file) =>
  /\.(stories|test)\.tsx?$|\.mdx$/.test(file);

export function main({ skill = 'implement' } = {}) {
  const { values } = parseArgs({
    options: {
      component: { type: 'string' },
      base: { type: 'string', default: APPROVAL_REF },
    },
  });
  if (!values.component)
    throw new Error('Usage: check-component.js --component <name>');

  const paths = componentPaths(values.component, skill);
  const specText = readFileSync(resolve(paths.spec), 'utf8');
  const spec = parseSpec(specText);
  const name = spec.meta.component;
  const home = componentHome(values.component);
  const directory = `${home.root}/${name}`;
  const errors = [];

  // `internal` decides which folder a build may write to and whether the package
  // exports the component, so a build can't change it: only a /spec PR can.
  const approved = git(['show', `${values.base}:${paths.spec}`]);
  if (
    approved.ok &&
    isInternalSpec(parseSpec(approved.output).meta) !== home.isInternal
  ) {
    errors.push(
      `${paths.spec} changes \`internal\`, which a build can't. Change it with /spec.`,
    );
  }

  if (!existsSync(resolve(directory))) {
    errors.push(`${directory} doesn't exist.`);
  } else {
    const read = (file) => {
      const path = resolve(join(directory, file));
      return existsSync(path) ? readFileSync(path, 'utf8') : '';
    };
    const files = readdirSync(resolve(directory));
    const sources = Object.fromEntries(
      files.map((file) => [join(directory, file), read(file)]),
    );
    const shipped = Object.fromEntries(
      Object.entries(sources).filter(([file]) => !isExampleFile(file)),
    );
    const shippedScripts = Object.fromEntries(
      Object.entries(shipped).filter(([file]) => /\.tsx?$/.test(file)),
    );
    errors.push(
      ...checkStructure({
        name,
        files,
        indexSource: read('index.ts'),
        specText,
        storySource: read(`${name}.stories.tsx`),
      }),
      ...checkTokens({
        expected: expectedTokens(spec),
        css: Object.values(shipped).join('\n'),
      }),
      ...checkTokensExist({
        sources,
        manifestTokens: JSON.parse(readFileSync(resolve(MANIFEST), 'utf8'))
          .tokens,
      }),
      ...checkInlineStyles({ sources: shippedScripts }),
      ...checkSuppressions({ sources }),
      ...checkDefaults({
        sections: spec.sections,
        source: read(`${name}.tsx`) + read(`${name}.types.ts`),
      }),
      ...checkPropTable({
        sections: spec.sections,
        storySource: read(`${name}.stories.tsx`),
      }),
      ...checkStoryDescriptions({ storySource: read(`${name}.stories.tsx`) }),
      ...checkKeyboardStories({
        specText,
        storySource: read(`${name}.stories.tsx`),
      }),
      ...checkApiTypes({ spec, cache: paths.cache }),
    );
    errors.push(
      ...checkExports({
        name,
        isInternal: home.isInternal,
        readSource: (file) => readFileSync(resolve(file), 'utf8'),
      }),
    );
  }
  const approvals = readApprovals(paths.cache);
  errors.push(
    ...checkScope({
      changedFiles: changedSince(values.base),
      component: values.component,
      spec: paths.spec,
      facts: paths.facts,
      isApproved: (file) =>
        // The build PR shows a spec amendment, and merging it approves it.
        file === paths.spec || approvals[file] === hashFile(file),
    }),
  );

  for (const error of errors) console.error(`ERROR: ${error}`);
  console.log(`${errors.length} errors.`);
  if (errors.length > 0) process.exitCode = 1;
}
