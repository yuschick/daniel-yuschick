import { summarizeDesign } from './summarize.js';

/**
 * Runs inside Figma, through the Plugin API, and collects the facts a design
 * score needs. It never changes the document. Figma can't be
 * opened from Node or CI, so an agent session runs it (figma-console's
 * `figma_execute`, or Figma MCP's `use_figma`) from the code `pnpm score
 * --figma-collector` prints, and saves the score it returns for `pnpm score
 * --design <file>`.
 *
 * The function is sent to Figma as source text, so it must not use anything
 * outside itself, and it's written in the plain JavaScript Figma runs.
 *
 * Nothing inside a system component's instance is collected beyond counting
 * its layers: the component is scored where it's defined, and what an
 * instance changes shows up as overrides.
 */

/**
 * @typedef {object} PaintFact
 * @property {string} type Such as SOLID or GRADIENT_LINEAR
 * @property {boolean} isBound A color variable or a paint style supplies it
 */

/**
 * @typedef {object} NodeFact
 * @property {string} id
 * @property {string} type
 * @property {PaintFact[]} fills
 * @property {PaintFact[]} strokes
 * @property {{ field: string, isBound: boolean }[]} spacing Non-zero padding
 *   and gaps of an auto layout
 * @property {{ field: string, isBound: boolean }[]} radii Non-zero corners
 * @property {{ isStyled: boolean } | null} text For text: a text style or
 *   bound type variables set it
 * @property {{ count: number, isBound: boolean } | null} effects
 * @property {boolean} isDetached A detached instance
 * @property {boolean} isAnnotated It carries a Dev Mode annotation
 * @property {boolean} isLeaf It draws something itself, rather than holding
 *   other layers
 */

/**
 * @typedef {object} InstanceFact
 * @property {string} id
 * @property {string} component The component, or its set for a variant
 * @property {'system' | 'pattern'} kind
 * @property {number} layers Leaf layers it draws, all covered by the system
 *   for a system instance
 * @property {{ id: string, fields: string[] }[]} overrides Overridden
 *   fields, as Figma reports them
 * @property {boolean} isAnnotated
 */

/**
 * @typedef {object} DesignSnapshot
 * @property {number} snapshotVersion
 * @property {string} capturedAt ISO time
 * @property {{ key: string | null, name: string }} file
 * @property {{ id: string, name: string }[]} roots
 * @property {NodeFact[]} nodes
 * @property {InstanceFact[]} instances
 */

/**
 * @param {{ figma: any, nodeIds: string[], patternSection: string }} options
 *   `patternSection` is a regular expression's source: a component inside a
 *   top-level section whose name matches it is an app pattern, not part of
 *   the system
 * @returns {Promise<DesignSnapshot>}
 */
export async function collectDesign({ figma, nodeIds, patternSection }) {
  const patternPattern = new RegExp(patternSection);
  const LEAF_TYPES = [
    'TEXT',
    'RECTANGLE',
    'ELLIPSE',
    'POLYGON',
    'STAR',
    'VECTOR',
    'LINE',
    'BOOLEAN_OPERATION',
  ];
  const SPACING_FIELDS = [
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'itemSpacing',
    'counterAxisSpacing',
  ];
  const RADIUS_FIELDS = [
    'topLeftRadius',
    'topRightRadius',
    'bottomRightRadius',
    'bottomLeftRadius',
  ];

  /** @type {NodeFact[]} */
  const nodes = [];
  /** @type {InstanceFact[]} */
  const instances = [];
  /** @type {{ id: string, name: string }[]} */
  const roots = [];

  /** @param {any} node */
  const bound = (node) => node.boundVariables || {};

  /**
   * @param {any} node
   * @param {'fills' | 'strokes'} field
   * @returns {PaintFact[]}
   */
  const paintsOf = (node, field) => {
    const paints = node[field];
    if (!Array.isArray(paints)) {
      return [];
    }
    const styleId = field === 'fills' ? node.fillStyleId : node.strokeStyleId;
    const hasStyle = typeof styleId === 'string' && styleId !== '';
    return paints
      .filter((paint) => paint.visible !== false && paint.type !== 'IMAGE')
      .map((paint) => ({
        type: paint.type,
        isBound:
          hasStyle ||
          Boolean(paint.boundVariables && paint.boundVariables.color),
      }));
  };

  /** @param {any} node */
  const countLeaves = (node) => {
    if (node.visible === false) {
      return 0;
    }
    if (LEAF_TYPES.includes(node.type)) {
      return 1;
    }
    let total = 0;
    for (const child of node.children || []) {
      total += countLeaves(child);
    }
    return total;
  };

  /** @param {any} component */
  const kindOf = (component) => {
    let top = component;
    while (top.parent && top.parent.type !== 'PAGE') {
      top = top.parent;
    }
    return top.type === 'SECTION' && patternPattern.test(top.name)
      ? 'pattern'
      : 'system';
  };

  /** @param {any} node */
  const isAnnotated = (node) =>
    Array.isArray(node.annotations) && node.annotations.length > 0;

  /** @param {any} node */
  const visit = async (node) => {
    if (node.visible === false) {
      return;
    }

    if (node.type === 'INSTANCE') {
      const main = await node.getMainComponentAsync();
      const component =
        main && main.parent && main.parent.type === 'COMPONENT_SET'
          ? main.parent
          : main;
      const kind = main ? kindOf(main) : 'system';
      instances.push({
        id: node.id,
        component: component ? component.name : '(missing)',
        kind,
        layers: countLeaves(node),
        overrides: (node.overrides || []).map((override) => ({
          id: override.id,
          fields: override.overriddenFields,
        })),
        isAnnotated: isAnnotated(node),
      });
      if (kind === 'system') {
        return;
      }
    }

    const variables = bound(node);
    const isAutoLayout = node.layoutMode && node.layoutMode !== 'NONE';
    const effects = Array.isArray(node.effects)
      ? node.effects.filter((effect) => effect.visible !== false)
      : [];

    nodes.push({
      id: node.id,
      type: node.type,
      fills: paintsOf(node, 'fills'),
      strokes: node.strokeWeight === 0 ? [] : paintsOf(node, 'strokes'),
      spacing: isAutoLayout
        ? SPACING_FIELDS.filter(
            (field) => typeof node[field] === 'number' && node[field] !== 0,
          ).map((field) => ({ field, isBound: Boolean(variables[field]) }))
        : [],
      radii: RADIUS_FIELDS.filter(
        (field) => typeof node[field] === 'number' && node[field] !== 0,
      ).map((field) => ({ field, isBound: Boolean(variables[field]) })),
      text:
        node.type === 'TEXT'
          ? {
              isStyled:
                (typeof node.textStyleId === 'string' &&
                  node.textStyleId !== '') ||
                Boolean(variables.fontSize),
            }
          : null,
      effects:
        effects.length > 0
          ? {
              count: effects.length,
              isBound:
                (typeof node.effectStyleId === 'string' &&
                  node.effectStyleId !== '') ||
                // A shadow binds its color, a blur its radius: any bound field
                effects.every(
                  (effect) =>
                    Object.keys(effect.boundVariables || {}).length > 0,
                ),
            }
          : null,
      isDetached: Boolean(node.detachedInfo),
      isAnnotated: isAnnotated(node),
      isLeaf: LEAF_TYPES.includes(node.type),
    });

    for (const child of node.children || []) {
      await visit(child);
    }
  };

  for (const id of nodeIds) {
    const root = await figma.getNodeByIdAsync(id);
    if (!root) {
      throw new Error(`No node ${id} in this file.`);
    }
    roots.push({ id, name: root.name });
    await visit(root);
  }

  return {
    snapshotVersion: 1,
    capturedAt: new Date().toISOString(),
    file: { key: figma.fileKey || null, name: figma.root.name },
    roots,
    nodes,
    instances,
  };
}

/**
 * The code to run in Figma: the collector and the summary, as one function
 * body that returns the score. Only the summary comes back, which keeps it
 * small enough to pass through an agent's tool call.
 *
 * @param {{ nodeIds: string[], patternSection?: string }} options
 * @returns {string}
 */
export function collectorCode({ nodeIds, patternSection = '^Patterns' }) {
  const options = JSON.stringify({ nodeIds, patternSection }).replace(
    /^\{/,
    '{ figma, ',
  );
  return [
    `const collectDesign = ${collectDesign.toString().replace(/^async function collectDesign/, 'async function')};`,
    `const summarizeDesign = ${summarizeDesign.toString().replace(/^function summarizeDesign/, 'function')};`,
    `return summarizeDesign(await collectDesign(${options}));`,
  ].join('\n');
}
