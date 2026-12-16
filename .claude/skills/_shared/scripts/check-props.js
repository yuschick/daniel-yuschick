import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

import { project } from './project.js';
import { parseSpec, specParts } from './spec.js';

// The parser the docs page renders the Figma guidance with, so this check reads
// a description's sections exactly as a reader sees them. Node strips its types.
const GUIDANCE_PARSER = new URL(
  '../../../../packages/storybook-config/src/parseFigmaGuidance.ts',
  import.meta.url,
);

// The sections that name a component's props. A compound component names its
// parts' props under PARTS, as Card does.
const PROPS_LABEL = /^(?:Props|Parts)\b/;

// A prop name as a description writes it: a bare word, or a hyphenated
// attribute such as aria-label.
const WORD = /[A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*/g;

// A word that can only be a code identifier, such as summaryText or
// aria-label, so naming one that doesn't exist is drift. A plain word such as
// "size" may just be English, so it's never reported.
const IDENTIFIER =
  /^(?:[a-z][a-z0-9]*[A-Z][A-Za-z0-9]*|(?:aria|data)-[a-z-]+)$/;

// Hooks, such as useDrawer, are named beside the props they pair with.
const HOOK = /^use[A-Z]/;

// Every component takes these, and none is its own API.
const UNIVERSAL_PROPS = new Set([
  'children',
  'className',
  'key',
  'ref',
  'style',
]);

/**
 * @typedef {object} ComponentApi
 * @property {Set<string>} publicProps The props the component declares itself,
 *   which its description must name.
 * @property {Set<string>} allProps Every prop it accepts, native attributes
 *   included.
 */

/**
 * @typedef {ComponentApi & { parts: Map<string, ComponentApi> }} CompoundApi
 */

/**
 * The text of a description's PROPS and PARTS sections, joined, or undefined
 * when it has neither.
 *
 * @param {{ description: string, parseGuidance: (options: { description: string }) => { label?: string, blocks: ({ kind: 'paragraph', text: string } | { kind: 'list', items: string[] })[] }[] }} options
 * @returns {string | undefined}
 */
export function readPropsText({ description, parseGuidance }) {
  const sections = parseGuidance({ description }).filter((section) =>
    PROPS_LABEL.test(section.label ?? ''),
  );
  if (sections.length === 0) return undefined;
  return sections
    .flatMap((section) => section.blocks)
    .flatMap((block) => (block.kind === 'list' ? block.items : [block.text]))
    .join('\n');
}

/**
 * Every word in the text, so a prop counts as named only by its exact name.
 *
 * @param {string} text
 * @returns {Set<string>}
 */
export const namedWords = (text) => new Set(text.match(WORD) ?? []);

/**
 * The text with every braced span, such as `{(controlProps) => …}`, removed.
 *
 * @param {string} text
 * @returns {string}
 */
export function withoutCode(text) {
  let depth = 0;
  let prose = '';
  for (const character of text) {
    if (character === '{') depth += 1;
    else if (character === '}') depth = Math.max(0, depth - 1);
    else if (depth === 0) prose += character;
  }
  return prose;
}

/**
 * Compares the props a description names with the shipped API, both ways: a
 * public prop the text doesn't name, and an identifier the text names that the
 * component doesn't accept.
 *
 * @param {{ label: string, text: string | undefined, publicProps: Map<string, string>, knownNames: Set<string> }} options
 *   `publicProps` maps each prop to the name it's reported by, such as
 *   `Card.Media objectFit`. `knownNames` holds every name the text may use.
 * @returns {string[]}
 */
export function compareProps({ label, text, publicProps, knownNames }) {
  const errors = [];
  const words = namedWords(text ?? '');
  const missingSection =
    text === undefined ? ' The description has no PROPS section.' : '';
  for (const [prop, reportedName] of publicProps) {
    if (!words.has(prop)) {
      errors.push(
        `${label}: PROPS doesn't name the public prop ${reportedName}.${missingSection}`,
      );
    }
  }
  // A code sample in braces, such as Field's render function, names its own
  // parameters, so only the prose around it can name a prop that isn't there.
  for (const word of namedWords(withoutCode(text ?? ''))) {
    if (IDENTIFIER.test(word) && !HOOK.test(word) && !knownNames.has(word)) {
      errors.push(
        `${label}: PROPS names ${word}, which isn't a prop in the types.`,
      );
    }
  }
  return errors;
}

/**
 * Figma's property names, without the id Figma appends, such as
 * `showDescription#12:3`. A description may name a Figma-only property.
 *
 * @param {object} payload The facts payload
 * @returns {Set<string>}
 */
const figmaPropertyNames = (payload) =>
  new Set(
    Object.keys(payload.properties ?? {}).map((name) => name.split('#')[0]),
  );

const toPascalCase = (name) =>
  name
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

/**
 * The checks for one spec: its root facts against the component, and each part
 * with its own facts against the matching compound part. A compound part
 * without facts of its own, such as Card.Media, is documented in the root's
 * description, so its props must be named there.
 *
 * @param {{ meta: Record<string, string>, rootFacts: object, partFacts: Map<string, object | null>, api: CompoundApi, nativeAttributes: Set<string>, parseGuidance: Parameters<typeof readPropsText>[0]['parseGuidance'], specName: string }} options
 * @returns {string[]}
 */
export function checkSpecProps({
  meta,
  rootFacts,
  partFacts,
  api,
  nativeAttributes,
  parseGuidance,
  specName,
}) {
  const errors = [];
  const component = meta.component;
  const factsParts = new Map(
    specParts(meta).map(({ name }) => [
      // breadcrumbs-item is Breadcrumbs.Item.
      toPascalCase(name.replace(new RegExp(`^${specName}-`), '')),
      name,
    ]),
  );
  const everyName = new Set([
    ...api.allProps,
    ...[...api.parts.values()].flatMap((part) => [...part.allProps]),
    ...nativeAttributes,
  ]);

  const rootProps = new Map([...api.publicProps].map((prop) => [prop, prop]));
  for (const [partName, part] of api.parts) {
    if (factsParts.has(partName)) continue;
    for (const prop of part.publicProps) {
      rootProps.set(prop, `${component}.${partName} ${prop}`);
    }
  }
  errors.push(
    ...compareProps({
      label: component,
      text: readPropsText({
        description: rootFacts.payload.description ?? '',
        parseGuidance,
      }),
      publicProps: rootProps,
      knownNames: new Set([
        ...everyName,
        ...figmaPropertyNames(rootFacts.payload),
      ]),
    }),
  );

  for (const [partName, factsName] of factsParts) {
    const part = api.parts.get(partName);
    const facts = partFacts.get(factsName);
    // A Figma part with no part in code, such as Select's picker, which is the
    // browser's own, has no props to name.
    if (!part || !facts) continue;
    errors.push(
      ...compareProps({
        label: `${component}.${partName} (${factsName}.facts.json)`,
        text: readPropsText({
          description: facts.payload.description ?? '',
          parseGuidance,
        }),
        publicProps: new Map([...part.publicProps].map((prop) => [prop, prop])),
        knownNames: new Set([
          ...part.allProps,
          ...nativeAttributes,
          ...figmaPropertyNames(facts.payload),
        ]),
      }),
    );
  }
  return errors;
}

/**
 * Reads every exported component's props from the TypeScript program, as
 * Storybook's props table would: a prop declared in this repo is the
 * component's own, and one declared in node_modules, such as an inherited HTML
 * attribute, isn't. An attribute of the element the component renders, found
 * from its ref, isn't its own API even when it's redeclared, such as a required
 * aria-label or Textarea's rows, but a name the element doesn't have is, such
 * as Button's size. A prop typed `never` is a forbidden one, as in a
 * controlled/uncontrolled union, unless another branch of the union allows it.
 *
 * @returns {{ components: Map<string, CompoundApi>, nativeAttributes: Set<string> }}
 */
export function readComponentApis() {
  // TypeScript 7 has no compiler API, so this uses the JavaScript one that
  // typescript-eslint already installs for @dy/configs.
  const require = createRequire(resolve('packages/configs/package.json'));
  const ts = require('typescript');

  const configFile = resolve(project.paths.componentsPackage, 'tsconfig.json');
  const config = ts.getParsedCommandLineOfConfigFile(
    configFile,
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
        throw new Error(
          ts.flattenDiagnosticMessageText(diagnostic.messageText),
        );
      },
    },
  );
  // The native attributes, read from React's and the DOM's own types, in a
  // file that only exists in memory.
  const probeFile = resolve(
    project.paths.componentsPackage,
    'src/__props-probe.ts',
  );
  const probeSource = [
    'export type NativeAttributes = React.AllHTMLAttributes<HTMLElement> & React.SVGAttributes<SVGElement>;',
    'export type GlobalAttributes = React.HTMLAttributes<HTMLElement>;',
    'export type HtmlTags = HTMLElementTagNameMap;',
    'export type SvgTags = SVGElementTagNameMap;',
    'export type IntrinsicElements = React.JSX.IntrinsicElements;',
    '',
  ].join('\n');
  const host = ts.createCompilerHost(config.options);
  const { getSourceFile, fileExists, readFile } = host;
  host.getSourceFile = (fileName, languageVersion, ...rest) =>
    fileName === probeFile
      ? ts.createSourceFile(fileName, probeSource, languageVersion)
      : getSourceFile.call(host, fileName, languageVersion, ...rest);
  host.fileExists = (fileName) =>
    fileName === probeFile || fileExists.call(host, fileName);
  host.readFile = (fileName) =>
    fileName === probeFile ? probeSource : readFile.call(host, fileName);

  const barrels = [project.paths.entry, project.paths.internalBarrel].map(
    (file) => resolve(file),
  );
  const program = ts.createProgram({
    rootNames: [...barrels, probeFile],
    options: config.options,
    host,
  });
  const checker = program.getTypeChecker();

  const exportsOf = (fileName) => {
    const sourceFile = program.getSourceFile(fileName);
    const moduleSymbol = sourceFile && checker.getSymbolAtLocation(sourceFile);
    return moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : [];
  };
  const resolveAlias = (symbol) =>
    symbol.flags & ts.SymbolFlags.Alias
      ? checker.getAliasedSymbol(symbol)
      : symbol;

  const probe = new Map(
    exportsOf(probeFile).map((symbol) => [
      symbol.name,
      checker.getDeclaredTypeOfSymbol(symbol),
    ]),
  );
  const namesOf = (type) =>
    new Set(checker.getPropertiesOfType(type).map((property) => property.name));
  const nativeAttributes = namesOf(probe.get('NativeAttributes'));
  const globalAttributes = namesOf(probe.get('GlobalAttributes'));

  // Each DOM element type's attributes in React, such as HTMLSelectElement's
  // from <select>. Element types several tags share get all their attributes.
  // The same by tag, for a component whose `as` picks the element.
  const elementAttributes = new Map();
  const tagAttributes = new Map();
  const intrinsicElements = probe.get('IntrinsicElements');
  for (const tagMap of [probe.get('HtmlTags'), probe.get('SvgTags')]) {
    for (const tag of checker.getPropertiesOfType(tagMap)) {
      const elementName = checker.getTypeOfSymbol(tag).getSymbol()?.name;
      const intrinsic = intrinsicElements.getProperty(tag.name);
      if (!elementName || !intrinsic) continue;
      const names = namesOf(checker.getTypeOfSymbol(intrinsic));
      tagAttributes.set(tag.name, names);
      const attributes = elementAttributes.get(elementName) ?? new Set();
      for (const name of names) attributes.add(name);
      elementAttributes.set(elementName, attributes);
    }
  }

  const isRepoDeclared = (property) => {
    const declarations = property.declarations ?? [];
    return (
      declarations.length > 0 &&
      declarations.every(
        (declaration) =>
          !declaration.getSourceFile().fileName.includes('/node_modules/'),
      )
    );
  };

  // The element types a ref prop holds, such as HTMLSelectElement, read from
  // the `current` of its RefObject.
  const elementsOfRef = (property) => {
    const refType = checker.getNonNullableType(
      checker.getTypeOfSymbol(property),
    );
    const options = refType.isUnion() ? refType.types : [refType];
    return options.flatMap((option) => {
      const current = option.getProperty('current');
      if (!current) return [];
      const element = checker.getNonNullableType(
        checker.getTypeOfSymbol(current),
      );
      const elements = element.isUnion() ? element.types : [element];
      return elements.flatMap((type) => type.getSymbol()?.name ?? []);
    });
  };

  // The tags a polymorphic `as` prop can render, such as Typography's time.
  const tagsOfAs = (property) => {
    const asType = checker.getNonNullableType(
      checker.getTypeOfSymbol(property),
    );
    const options = asType.isUnion() ? asType.types : [asType];
    return options.flatMap((option) =>
      option.isStringLiteral() ? [option.value] : [],
    );
  };

  /** @returns {ComponentApi | undefined} */
  const readApi = (componentType) => {
    const [signature] = componentType.getCallSignatures();
    const [propsParameter] = signature?.getParameters() ?? [];
    if (!propsParameter) return undefined;
    const propsType = checker.getTypeOfSymbol(propsParameter);
    const branches = propsType.isUnion() ? propsType.types : [propsType];
    const allowed = branches.flatMap((branch) =>
      checker
        .getPropertiesOfType(branch)
        .filter(
          (property) =>
            !(
              checker.getNonNullableType(checker.getTypeOfSymbol(property))
                .flags & ts.TypeFlags.Never
            ),
        ),
    );
    const rendered = [
      ...allowed
        .filter((property) => property.name === 'ref')
        .flatMap((property) =>
          elementsOfRef(property).map(
            (name) => elementAttributes.get(name) ?? globalAttributes,
          ),
        ),
      ...allowed
        .filter((property) => property.name === 'as')
        .flatMap((property) =>
          tagsOfAs(property).flatMap((tag) => tagAttributes.get(tag) ?? []),
        ),
    ];
    // Without a ref or an `as` to say which element renders, only the global
    // attributes are surely native.
    const ownAttributes =
      rendered.length > 0
        ? new Set(rendered.flatMap((names) => [...names]))
        : globalAttributes;
    const publicProps = new Set(
      allowed
        .filter(
          (property) =>
            isRepoDeclared(property) &&
            !UNIVERSAL_PROPS.has(property.name) &&
            !ownAttributes.has(property.name),
        )
        .map((property) => property.name),
    );
    const allProps = new Set(allowed.map((property) => property.name));
    return { publicProps, allProps };
  };

  const components = new Map();
  for (const barrel of barrels) {
    for (const exported of exportsOf(barrel)) {
      if (!/^[A-Z]/.test(exported.name)) continue;
      const symbol = resolveAlias(exported);
      if (!(symbol.flags & ts.SymbolFlags.Value)) continue;
      const componentType = checker.getTypeOfSymbol(symbol);
      const api = readApi(componentType);
      if (!api) continue;
      const parts = new Map();
      for (const property of checker.getPropertiesOfType(componentType)) {
        if (!/^[A-Z]/.test(property.name)) continue;
        const partApi = readApi(checker.getTypeOfSymbol(property));
        if (partApi) parts.set(property.name, partApi);
      }
      components.set(exported.name, { ...api, parts });
    }
  }
  return { components, nativeAttributes };
}

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/**
 * Checks every spec's facts against its built component. A spec whose
 * component isn't built yet is skipped: its facts lead the build.
 *
 * @param {{ specs?: string }} [options]
 * @returns {Promise<{ errors: string[], checked: string[], skipped: string[] }>}
 */
export async function checkAllProps({ specs = project.paths.specs } = {}) {
  const { parseFigmaGuidance } = await import(GUIDANCE_PARSER.href);
  const { components, nativeAttributes } = readComponentApis();
  const errors = [];
  const checked = [];
  const skipped = [];
  for (const specName of readdirSync(resolve(specs)).sort()) {
    const directory = resolve(specs, specName);
    const specFile = join(directory, `${specName}.md`);
    const factsFile = join(directory, `${specName}.facts.json`);
    if (!existsSync(specFile) || !existsSync(factsFile)) continue;
    const { meta } = parseSpec(readFileSync(specFile, 'utf8'));
    const api = components.get(meta.component);
    if (!api) {
      skipped.push(meta.component);
      continue;
    }
    const partFacts = new Map(
      specParts(meta).map(({ name }) => {
        const file = join(directory, `${name}.facts.json`);
        return [name, existsSync(file) ? readJson(file) : null];
      }),
    );
    errors.push(
      ...checkSpecProps({
        meta,
        rootFacts: readJson(factsFile),
        partFacts,
        api,
        nativeAttributes,
        parseGuidance: parseFigmaGuidance,
        specName,
      }),
    );
    checked.push(meta.component);
  }
  return { errors, checked, skipped };
}

export async function main() {
  const { errors, checked, skipped } = await checkAllProps();
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.log(`Checked ${checked.length} components.`);
  if (skipped.length > 0) {
    console.log(`Not built yet, so skipped: ${skipped.join(', ')}.`);
  }
  console.log(`${errors.length} errors.`);
  if (errors.length > 0) process.exitCode = 1;
}
