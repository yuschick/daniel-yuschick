import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { RULE_ID, TOKEN_REFERENCE, project } from './project.js';
import {
  outOfScopeItems,
  parseSpec,
  partFactsPath,
  partTokensSection,
  specParts,
} from './spec.js';
import { checkFacts, toManifestName } from './check-facts.js';

const REQUIRED_SECTIONS = [
  'Purpose',
  'Anatomy',
  'API',
  'Figma tokens',
  'Additional tokens',
  'Behavior and accessibility',
  'Out of scope',
  'Decisions',
  'Open questions',
];

const DECISION_ID = /^D\d+$/;
// Another component's recorded decision, such as `button/D12`, cited when this
// spec follows it, so consistency settles a question without asking anyone.
const PRECEDENT = /^([a-z][a-z0-9-]*)\/(D\d+)$/;
// A token whose Figma description says it's Figma only is drawn in design but
// expressed another way in CSS, such as a focus ring radius the outline follows.
const FIGMA_ONLY = /\bFigma only:\s*([^.]*)/i;
const TOKEN_FIELDS_WITH_NONE = new Set(['fill', 'stroke', 'strokeWidth']);

const propertyName = (name) => name.split('#')[0];

function tableRows(section) {
  if (!section) return [];
  const [header, ...rows] = section.rows;
  return rows.map((row) =>
    Object.fromEntries(header.map((name, index) => [name, row[index] ?? ''])),
  );
}

/**
 * The spec's Figma token table, derived only from the facts. Identical values
 * are one row, so 135 variants stay reviewable.
 *
 * @param {object} payload The facts payload
 * @returns {string[][]} Layer, Property, When, Token, Source
 */
export function renderTokenRows(payload) {
  const rows = new Map();
  const add = (layer, field, when, value) => {
    const isNone = value === 'none' && TOKEN_FIELDS_WITH_NONE.has(field);
    if (!value.startsWith('token:') && !isNone) return;
    const token = isNone
      ? 'none'
      : `--${toManifestName(value.slice('token:'.length))}`;
    const key = [layer, field, token].join();
    if (!rows.has(key)) rows.set(key, { layer, field, token, when: [] });
    rows.get(key).when.push(when);
  };

  for (const layer of payload.summarized) {
    const layerName = layer.path === 'root' ? 'root' : layer.name;
    for (const fact of layer.facts) {
      if ('value' in fact) add(layerName, fact.field, 'all', fact.value);
      else {
        for (const [when, value] of Object.entries(fact.values)) {
          add(layerName, fact.field, when.replaceAll('|', ' / '), value);
        }
      }
    }
  }
  return [...rows.values()].map(({ layer, field, when, token }) => [
    layer,
    field,
    when.join('; '),
    token,
    'figma',
  ]);
}

/**
 * @param {string[]} sources Cells from a Source column
 * @param {{ ruleIds: Set<string>, decisionIds: Set<string>, precedents: Map<string, Set<string>> }} known
 */
function sourceErrors(sources, { ruleIds, decisionIds, precedents }) {
  const errors = [];
  for (const source of sources) {
    if (source === 'figma') continue;
    const precedent = source.match(PRECEDENT);
    if (precedent) {
      if (!precedents.get(precedent[1])?.has(precedent[2])) {
        errors.push(`unknown precedent ${source}`);
      }
    } else if (DECISION_ID.test(source)) {
      if (!decisionIds.has(source)) errors.push(`unknown decision ${source}`);
    } else if (RULE_ID.test(source)) {
      if (!ruleIds.has(source)) errors.push(`unknown rule ${source}`);
    } else {
      errors.push(`invalid source "${source}"`);
    }
  }
  return errors;
}

const splitSources = (cell) =>
  cell
    .split(',')
    .map((source) => source.trim())
    .filter(Boolean);

/** @param {object} payload The facts payload */
const propertiesOf = (payload) =>
  new Map(
    Object.entries(payload.properties).map(([name, definition]) => [
      propertyName(name),
      definition,
    ]),
  );

/**
 * A row that cites `figma` must name a real Figma property, with matching
 * variant values and default.
 *
 * @param {{ rows: Record<string, string>[], properties: Map<string, any>, sectionName: string }} options
 */
function figmaPropertyErrors({ rows, properties, sectionName }) {
  const errors = [];
  for (const row of rows) {
    if (!splitSources(row.Source ?? '').includes('figma')) continue;
    const definition = properties.get(row.Figma);
    if (!definition) {
      errors.push(
        `${sectionName}: "${row.Prop}" cites Figma property "${row.Figma}", which doesn't exist.`,
      );
    } else if (definition.type === 'VARIANT') {
      const values = row.Values.split(',').map((value) => value.trim());
      if (
        [...values].sort().join() !==
        [...definition.variantOptions].sort().join()
      ) {
        errors.push(
          `${sectionName}: "${row.Prop}" values ${values.join()} don't match Figma ${definition.variantOptions.join()}.`,
        );
      }
      if (row.Default !== definition.defaultValue) {
        errors.push(
          `${sectionName}: "${row.Prop}" default ${row.Default} doesn't match Figma ${definition.defaultValue}.`,
        );
      }
    }
  }
  return errors;
}

/**
 * A token table must hold exactly the rows its facts produce.
 *
 * @param {{ sections: Map<string, { rows: string[][] }>, sectionName: string, payload: object }} options
 */
function tokenTableErrors({ sections, sectionName, payload }) {
  const errors = [];
  const expected = renderTokenRows(payload).map((row) => row.join(' | '));
  const actual = (sections.get(sectionName)?.rows ?? [])
    .slice(1)
    .map((row) => row.join(' | '));
  for (const row of expected) {
    if (!actual.includes(row)) errors.push(`${sectionName}: missing "${row}".`);
  }
  for (const row of actual) {
    if (!expected.includes(row)) {
      errors.push(`${sectionName}: "${row}" isn't in the facts.`);
    }
  }
  return errors;
}

/**
 * Figma marks a token design-only in its description, so the spec can't miss
 * the Out of scope row that tells /implement not to use it.
 *
 * @param {{ payload: object, manifest: { tokens: Record<string, any> }, outOfScopeStarts: string[] }} options
 */
function figmaOnlyErrors({ payload, manifest, outOfScopeStarts }) {
  const errors = [];
  const figmaTokens = new Set(renderTokenRows(payload).map((row) => row[3]));
  for (const token of figmaTokens) {
    const description = manifest.tokens[token.slice(2)]?.description ?? '';
    const [, reason] = description.match(FIGMA_ONLY) ?? [];
    if (
      reason !== undefined &&
      !outOfScopeStarts.some((item) => item.startsWith(`\`${token}\``))
    ) {
      errors.push(
        `Out of scope: ${token} is Figma only, per its description, so code must not use it. Add this row: | \`${token}\` in code; ${reason.trim() || 'design only'} | - | figma |`,
      );
    }
  }
  return errors;
}

/**
 * Every fact question must be named under a decision's Resolves.
 *
 * @param {{ facts: { hash: string, payload: object }, manifest: object, resolved: string }} options
 */
function unresolvedFactErrors({ facts, manifest, resolved }) {
  const errors = [];
  for (const question of checkFacts({ facts, manifest }).questions) {
    let subject = question.split(' has no token')[0];
    if (question.startsWith('Hidden layer ')) subject = question.split(' ')[2];
    if (question.startsWith('Variant grid:')) subject = 'Variant grid';
    if (question.startsWith('Illustration ')) {
      subject = `${question.match(/^Illustration (.+?) \(\d+ vector shapes/)?.[1]} illustration`;
    }
    if (!resolved.includes(subject)) {
      errors.push(`No decision resolves the fact: ${question}`);
    }
  }
  return errors;
}

/**
 * A part with its own Figma component, listed as `parts.<name>` in the front
 * matter, is held to its own facts exactly as the root is to the spec's: the
 * hash, a generated token table in its own section, its Figma properties, its
 * Figma-only tokens and its fact questions. Its props live under Parts.
 *
 * @param {{ sections: Map<string, any>, meta: Record<string, string>, partFacts: Map<string, { hash: string, payload: object } | null>, manifest: object, known: object, outOfScope: Record<string, string>[], outOfScopeStarts: string[], resolved: string }} options
 * @returns {string[]}
 */
function checkParts({
  sections,
  meta,
  partFacts,
  manifest,
  known,
  outOfScope,
  outOfScopeStarts,
  resolved,
}) {
  const errors = [];
  const parts = specParts(meta);
  // Parts holds one table per part, so each later table's header is read as a
  // row and skipped here.
  const partRows = tableRows(sections.get('Parts')).filter(
    (row) => row.Source !== 'Source',
  );
  if (parts.length > 0 && !sections.has('Parts')) {
    errors.push(
      'Missing section: Parts. A spec with parts.<name> in its front matter documents each part there.',
    );
  }
  for (const part of parts) {
    const label = `Part ${part.name}`;
    const facts = partFacts.get(part.name);
    if (!facts) {
      errors.push(
        `${label}: no facts. Save its extraction as ${part.name}.facts.json beside the spec.`,
      );
      continue;
    }
    if (!/^\d+:\d+$/.test(part.figmaNode)) {
      errors.push(
        `${label}: write parts.${part.name} as "<figma node> <facts hash>".`,
      );
    }
    if (part.factsHash !== facts.hash) {
      errors.push(
        `${label}: facts hash ${part.factsHash} doesn't match the facts (${facts.hash}). Re-run the spec from current facts.`,
      );
    }
    errors.push(
      ...checkFacts({ facts, manifest }).errors.map(
        (error) => `Facts (${part.name}): ${error}`,
      ),
    );
    const sectionName = partTokensSection(part.name);
    if (!sections.has(sectionName)) {
      errors.push(`Missing section: ${sectionName}.`);
    }
    errors.push(
      ...tokenTableErrors({ sections, sectionName, payload: facts.payload }),
      ...figmaOnlyErrors({
        payload: facts.payload,
        manifest,
        outOfScopeStarts,
      }),
      ...unresolvedFactErrors({ facts, manifest, resolved }),
    );
    const accountedFor = new Set([
      ...partRows.map((row) => row.Figma),
      ...outOfScope.map((row) => row.Figma),
    ]);
    for (const name of propertiesOf(facts.payload).keys()) {
      if (!accountedFor.has(name)) {
        errors.push(
          `${label}: Figma property "${name}" is in neither Parts nor Out of scope.`,
        );
      }
    }
  }
  for (const name of sections.keys()) {
    if (
      name.startsWith(partTokensSection('')) &&
      !parts.some((part) => partTokensSection(part.name) === name)
    ) {
      errors.push(`${name}: no matching parts.<name> in the front matter.`);
    }
  }
  for (const error of sourceErrors(
    partRows.flatMap((row) => splitSources(row.Source ?? '')),
    known,
  )) {
    errors.push(`Parts: a row has ${error}.`);
  }
  return errors;
}

/**
 * Checks a spec against the saved facts, the shipped tokens and the standards.
 * A row with no valid source is an invented feature until proven otherwise.
 *
 * A spec is approved by being on `main`, never by a field, so `status` is
 * rejected. `isReady` asks whether it can open a PR: no open questions left.
 *
 * @param {{ spec: ReturnType<typeof parseSpec>, facts: { hash: string, payload: object }, manifest: { tokens: Record<string, unknown> }, ruleIds: Set<string>, precedents?: Map<string, Set<string>>, markdown: string, isReady?: boolean, partFacts?: Map<string, { hash: string, payload: object } | null> }} options
 * @returns {string[]} Errors
 */
export function checkSpec({
  spec,
  facts,
  manifest,
  ruleIds,
  precedents = new Map(),
  markdown,
  isReady = false,
  partFacts = new Map(),
}) {
  const errors = [];
  const { meta, sections } = spec;
  const { payload } = facts;

  if ('status' in meta) {
    errors.push(
      `Remove status: a spec is approved by merging it into ${project.defaultBranch}, not by a field.`,
    );
  }
  if ('internal' in meta && meta.internal !== 'true') {
    errors.push(
      `internal is "${meta.internal}": write \`internal: true\`, or leave it out for a public component.`,
    );
  }
  if (meta.factsHash !== facts.hash) {
    errors.push(
      `factsHash ${meta.factsHash} doesn't match the facts (${facts.hash}). Re-run the spec from current facts.`,
    );
  }
  for (const name of REQUIRED_SECTIONS) {
    if (!sections.has(name)) errors.push(`Missing section: ${name}.`);
  }
  errors.push(
    ...checkFacts({ facts, manifest }).errors.map((error) => `Facts: ${error}`),
  );

  const decisions = tableRows(sections.get('Decisions'));
  const known = {
    ruleIds,
    decisionIds: new Set(decisions.map((row) => row.ID)),
    precedents,
  };
  const checkRows = (sectionName, rows, label) => {
    for (const row of rows) {
      const sources = splitSources(row.Source ?? '');
      if (sources.length === 0) {
        errors.push(`${sectionName}: "${row[label]}" has no source.`);
      }
      for (const error of sourceErrors(sources, known)) {
        errors.push(`${sectionName}: "${row[label]}" has ${error}.`);
      }
    }
  };

  const api = tableRows(sections.get('API'));
  const outOfScope = tableRows(sections.get('Out of scope'));
  checkRows('API', api, 'Prop');
  if (sections.has('API') && !api.some((row) => row.Prop?.startsWith('...'))) {
    errors.push(
      'API: no ...htmlAttributes row. Every component extends its native attributes (TS-01), and /implement checks them against this row.',
    );
  }
  checkRows('Out of scope', outOfScope, 'Item');
  checkRows(
    'Behavior and accessibility',
    tableRows(sections.get('Behavior and accessibility')),
    'Requirement',
  );

  const figmaProperties = propertiesOf(payload);
  errors.push(
    ...figmaPropertyErrors({
      rows: api,
      properties: figmaProperties,
      sectionName: 'API',
    }),
  );

  const accountedFor = new Set([
    ...api.map((row) => row.Figma),
    ...outOfScope.map((row) => row.Figma),
  ]);
  for (const name of figmaProperties.keys()) {
    if (!accountedFor.has(name)) {
      errors.push(
        `Figma property "${name}" is in neither API nor Out of scope.`,
      );
    }
  }

  const outOfScopeStarts = outOfScopeItems(sections.get('Out of scope'));
  errors.push(
    ...tokenTableErrors({ sections, sectionName: 'Figma tokens', payload }),
    ...figmaOnlyErrors({ payload, manifest, outOfScopeStarts }),
  );

  const additional = tableRows(sections.get('Additional tokens'));
  checkRows('Additional tokens', additional, 'Token');
  for (const row of additional) {
    if (splitSources(row.Source ?? '').includes('figma')) {
      errors.push(
        `Additional tokens: "${row.Token}" can't cite figma; those belong in Figma tokens.`,
      );
    }
  }

  for (const [token] of markdown.matchAll(TOKEN_REFERENCE)) {
    if (!(token.slice(2) in manifest.tokens)) {
      errors.push(
        `Token ${token} doesn't exist in ${project.packages.tokens}.`,
      );
    }
  }

  for (const row of decisions) {
    const sources = splitSources(row.Source ?? '').filter(
      (source) => source !== project.approver,
    );
    if (!row.Source?.trim())
      errors.push(`Decisions: "${row.ID}" has no source.`);
    for (const error of sourceErrors(sources, known)) {
      errors.push(`Decisions: "${row.ID}" has ${error}.`);
    }
  }
  const resolved = decisions.map((row) => row.Resolves ?? '').join('\n');
  errors.push(...unresolvedFactErrors({ facts, manifest, resolved }));

  errors.push(
    ...checkParts({
      sections,
      meta,
      partFacts,
      manifest,
      known,
      outOfScope,
      outOfScopeStarts,
      resolved,
    }),
  );

  const openQuestions = (sections.get('Open questions')?.text ?? [])
    .join('\n')
    .trim();
  if (isReady && openQuestions !== 'None.') {
    errors.push(
      'A spec ready for review must say "None." under Open questions.',
    );
  }
  return errors;
}

async function collectRuleIds(directory) {
  const ruleIds = new Set();
  for (const file of await readdir(directory)) {
    if (!file.endsWith('.md')) continue;
    const text = await readFile(join(directory, file), 'utf8');
    for (const [, id] of text.matchAll(/^### ([A-Z0-9]+-\d+) ·/gm)) {
      ruleIds.add(id);
    }
  }
  return ruleIds;
}

/**
 * Every other spec's decision IDs, by component, for `<component>/D<n>` sources.
 *
 * @param {string} directory
 * @returns {Promise<Map<string, Set<string>>>}
 */
export async function collectPrecedents(directory) {
  const precedents = new Map();
  for (const component of await readdir(directory)) {
    const file = join(directory, component, `${component}.md`);
    let markdown;
    try {
      markdown = await readFile(file, 'utf8');
    } catch {
      continue;
    }
    const decisions = tableRows(parseSpec(markdown).sections.get('Decisions'));
    precedents.set(component, new Set(decisions.map((row) => row.ID)));
  }
  return precedents;
}

/**
 * Everything the spec and facts checks report as errors, read from disk. Used
 * wherever a spec must be ready to build: `/spec`'s last step, the approval
 * gate, and CI through the command-line wrapper.
 *
 * @param {{ spec: string, facts: string, isReady?: boolean, manifest?: string, standards?: string }} files
 * @returns {Promise<string[]>}
 */
export async function readSpecErrors({
  spec,
  facts,
  isReady = false,
  manifest = project.paths.tokensManifest,
  standards = project.paths.standards,
}) {
  const readJson = async (file) =>
    JSON.parse(await readFile(resolve(file), 'utf8'));
  const [factsJson, manifestJson] = await Promise.all([
    readJson(facts),
    readJson(manifest),
  ]);
  const markdown = await readFile(resolve(spec), 'utf8');
  const parsed = parseSpec(markdown);
  return [
    ...checkFacts({ facts: factsJson, manifest: manifestJson }).errors,
    ...checkSpec({
      spec: parsed,
      facts: factsJson,
      manifest: manifestJson,
      ruleIds: await collectRuleIds(resolve(standards)),
      precedents: await collectPrecedents(resolve(project.paths.specs)),
      markdown,
      isReady,
      partFacts: await readPartFacts({ meta: parsed.meta, facts }),
    }),
  ];
}

/**
 * Each part's facts, read from beside the root's, or null when it's missing.
 *
 * @param {{ meta: Record<string, string>, facts: string }} options
 * @returns {Promise<Map<string, { hash: string, payload: object } | null>>}
 */
export async function readPartFacts({ meta, facts }) {
  const entries = await Promise.all(
    specParts(meta).map(async ({ name }) => {
      try {
        const text = await readFile(
          resolve(partFactsPath(facts, name)),
          'utf8',
        );
        return [name, JSON.parse(text)];
      } catch {
        return [name, null];
      }
    }),
  );
  return new Map(entries);
}

export async function main() {
  const { values } = parseArgs({
    options: {
      facts: { type: 'string' },
      spec: { type: 'string' },
      'print-rows': { type: 'boolean', default: false },
      ready: { type: 'boolean', default: false },
      manifest: {
        type: 'string',
        default: project.paths.tokensManifest,
      },
      standards: { type: 'string', default: project.paths.standards },
    },
  });
  if (!values.facts) throw new Error('--facts is required');
  const readJson = async (file) =>
    JSON.parse(await readFile(resolve(file), 'utf8'));
  const facts = await readJson(values.facts);

  if (values['print-rows']) {
    console.log('| Layer | Property | When | Token | Source |');
    console.log('| :-- | :-- | :-- | :-- | :-- |');
    for (const [layer, field, when, token, source] of renderTokenRows(
      facts.payload,
    )) {
      console.log(
        `| ${layer} | ${field} | ${when} | \`${token}\` | ${source} |`,
      );
    }
    return;
  }

  if (!values.spec) throw new Error('--spec is required');
  const markdown = await readFile(resolve(values.spec), 'utf8');
  const spec = parseSpec(markdown);
  const errors = checkSpec({
    spec,
    partFacts: await readPartFacts({ meta: spec.meta, facts: values.facts }),
    facts,
    manifest: await readJson(values.manifest),
    ruleIds: await collectRuleIds(resolve(values.standards)),
    precedents: await collectPrecedents(resolve(project.paths.specs)),
    markdown,
    isReady: values.ready,
  });
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.log(`${errors.length} errors.`);
  if (errors.length > 0) process.exitCode = 1;
}
