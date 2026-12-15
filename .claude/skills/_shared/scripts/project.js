import { readFileSync } from 'node:fs';

/** The one file that changes between projects. See `.claude/skills/README.md`. */
export const PROFILE_URL = new URL('../../project.json', import.meta.url);

const isString = (value) => typeof value === 'string' && value.length > 0;
const isPositive = (value) => typeof value === 'number' && value > 0;
const isColorScheme = (value) => value === 'dark' || value === 'light';
const isStrings = (value) =>
  Array.isArray(value) && value.length > 0 && value.every(isString);

/** Every field a skill reads, with the check it must pass. */
const FIELDS = {
  approver: isString,
  defaultBranch: isString,
  gh: isStrings,
  'figma.fileKey': isString,
  'figma.iconsSection': isString,
  'packages.components': isString,
  'packages.icons': isString,
  'packages.storybook': isString,
  'packages.tokens': isString,
  'paths.componentsPackage': isString,
  'paths.components': isString,
  'paths.barrels': isStrings,
  'paths.entry': isString,
  'paths.internalComponents': isString,
  'paths.internalBarrel': isString,
  'paths.typeRegistry': isString,
  'paths.specs': isString,
  'paths.standards': isString,
  'paths.tokensPackage': isString,
  'paths.tokensManifest': isString,
  'paths.iconsPackage': isString,
  'paths.prTemplate': isString,
  'paths.reviewed': isStrings,
  'paths.evalsLog': isString,
  'pages.app': isString,
  'pages.package': isString,
  'pages.specs': isString,
  'pages.colorScheme': isColorScheme,
  'pages.open': isStrings,
  'pages.settings': isStrings,
  'articles.content': isString,
  'articles.ledgers': isString,
  'articles.outOfScope': isStrings,
  'patch.runs': isString,
  'patch.minReleaseAgeDays': isPositive,
  'tokens.prefix': isString,
  'rules.domains': isStrings,
  'commands.buildIcons': isString,
  'commands.buildTokens': isString,
  'commands.verify': isStrings,
  'commands.score': isString,
  'reviewers.spec': isString,
  'reviewers.component': isString,
  'reviewers.pattern': isString,
  'reviewers.finding': isString,
  'reviewers.dependency': isString,
};

/**
 * @param {unknown} profile
 * @returns {string[]} One message per missing or malformed field.
 */
export function checkProfile(profile) {
  return Object.entries(FIELDS)
    .filter(([path, isValid]) => {
      const value = path
        .split('.')
        .reduce((node, key) => node?.[key], /** @type {any} */ (profile));
      return !isValid(value);
    })
    .map(([path]) => `project.json: ${path} is missing or malformed.`);
}

/** @param {URL | string} url */
export function loadProfile(url = PROFILE_URL) {
  const profile = JSON.parse(readFileSync(url, 'utf8'));
  const errors = checkProfile(profile);
  if (errors.length > 0) throw new Error(errors.join('\n'));
  return profile;
}

export const project = loadProfile();

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const domains = project.rules.domains.join('|');

/** A whole standards rule ID, such as `A11Y-14`. */
export const RULE_ID = new RegExp(`^(?:${domains})-\\d+$`);

/** Rule IDs cited anywhere in a text. Global, so use it with `match`. */
export const CITED_RULE = new RegExp(`\\b(?:${domains})-\\d+\\b`, 'g');

/** Top-layer token references, such as `--dy-space-m`. Global. */
export const TOKEN_REFERENCE = new RegExp(
  `${escape(project.tokens.prefix)}[a-z0-9-]+`,
  'g',
);

/** The approval ref: a spec is approved by being on the default branch. */
export const APPROVAL_REF = `origin/${project.defaultBranch}`;
