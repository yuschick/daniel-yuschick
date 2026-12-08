/**
 * Adoption is the share of elements with a design system counterpart that are
 * written with it: a `<Button>` from `@dy/react` rather than a raw `<button>`.
 * It's measured in the same ESLint pass as the rules, by a rule that reports
 * every element it counts, and its reports are kept out of the conformance
 * score.
 */

export const DS_PACKAGE = '@dy/react';
export const ADOPTION_RULE = 'dy-evals/adoption';

/**
 * Raw elements by the components that replace them. Only elements a
 * component exists for, so the share can't be lowered by markup the system
 * doesn't offer: `span`, `strong`, `em` and `time` are left out because they
 * also wrap text for structure, not only for type. Every component named here
 * must be exported by `@dy/react` (a test checks).
 *
 * @type {Record<string, string[]>}
 */
export const COUNTERPARTS = {
  a: ['Anchor'],
  button: ['Button', 'IconButton'],
  dd: ['Typography'],
  dialog: ['Drawer'],
  dt: ['Typography'],
  figcaption: ['Typography'],
  h1: ['Heading'],
  h2: ['Heading'],
  h3: ['Heading'],
  h4: ['Heading'],
  h5: ['Heading'],
  h6: ['Heading'],
  nav: ['Navigation'],
  p: ['Typography'],
};

const COUNTERPART_COMPONENTS = new Set(Object.values(COUNTERPARTS).flat());

/**
 * @typedef {object} AdoptionSummary
 * @property {number | null} rate System elements over system plus raw
 *   counterparts, 0–1, or `null` when nothing with a counterpart is rendered
 * @property {number} system Elements written with a counterpart component
 * @property {number} raw Raw elements a component exists for
 * @property {Record<string, number>} byComponent Every `@dy/react` component
 *   rendered, counterpart or not
 * @property {Record<string, number>} rawByElement
 */

/** @type {import('eslint').Rule.RuleModule} */
const adoptionRule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Counts design system and raw elements' },
    schema: [],
  },
  create(context) {
    /** @type {Map<string, string>} Local name to the component it imports */
    const imported = new Map();

    return {
      ImportDeclaration(node) {
        if (node.source.value !== DS_PACKAGE) {
          return;
        }
        for (const specifier of node.specifiers) {
          if (
            specifier.type === 'ImportSpecifier' &&
            specifier.imported.type === 'Identifier'
          ) {
            imported.set(specifier.local.name, specifier.imported.name);
          }
        }
      },
      /** @param {any} node A JSXOpeningElement, which ESLint's types omit */
      JSXOpeningElement(node) {
        let name = node.name;
        // `<Card.Media>` counts as a use of Card
        while (name.type === 'JSXMemberExpression') {
          name = name.object;
        }
        if (name.type !== 'JSXIdentifier') {
          return;
        }
        const component = imported.get(name.name);

        if (component) {
          context.report({ node, message: `system:${component}` });
        } else if (Object.hasOwn(COUNTERPARTS, name.name)) {
          context.report({ node, message: `raw:${name.name}` });
        }
      },
    };
  },
};

export const adoptionPlugin = {
  meta: { name: 'dy-evals' },
  rules: { adoption: adoptionRule },
};

/**
 * @param {string[]} reports The adoption rule's messages, such as
 *   `system:Button` or `raw:button`
 * @returns {AdoptionSummary}
 */
export function summarizeAdoption(reports) {
  /** @type {Record<string, number>} */
  const byComponent = {};
  /** @type {Record<string, number>} */
  const rawByElement = {};
  let system = 0;
  let raw = 0;

  for (const report of reports) {
    const [kind, name = ''] = report.split(':');
    if (kind === 'system') {
      byComponent[name] = (byComponent[name] ?? 0) + 1;
      if (COUNTERPART_COMPONENTS.has(name)) {
        system += 1;
      }
    } else if (kind === 'raw') {
      rawByElement[name] = (rawByElement[name] ?? 0) + 1;
      raw += 1;
    }
  }

  return {
    rate: system + raw === 0 ? null : system / (system + raw),
    system,
    raw,
    byComponent,
    rawByElement,
  };
}
