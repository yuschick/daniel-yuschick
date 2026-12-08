/**
 * Turns a design snapshot into the same three measures as code: rules met,
 * escape hatches and adoption. It runs inside Figma beside the collector, so
 * only the summary comes back, and like the collector it must not use
 * anything outside itself.
 *
 * - **Rules:** each kind of value a token should supply (color, spacing,
 *   radius, type, effects) is a check, met when every value of that kind in
 *   scope is bound to a variable or a style. A zero needs no token, as `0`
 *   needs none in CSS-07.
 * - **Escape hatches:** detached instances, and instances whose visual
 *   fields were overridden. Text, visibility, component properties and size
 *   are the instance's API or its parent's layout, so changing them isn't
 *   stepping around anything. An
 *   annotation counts as the explanation GEN-01 asks of code.
 * - **Adoption:** the share of drawn layers that sit inside a system
 *   component's instance.
 */

/**
 * @typedef {object} DesignScore
 * @property {'design'} medium
 * @property {{ key: string | null, name: string }} file
 * @property {{ id: string, name: string }[]} roots
 * @property {string} capturedAt
 * @property {number} nodes Layers scored, outside system instances
 * @property {import('../conformance.js').ConformanceSummary} conformance
 *   Each check also has `total`, the values it covered, so a binding share
 *   can be read beside it; `files` holds sample node IDs, at most 10
 * @property {{ total: number, annotated: number, byKind: { detached: number, override: number }, byComponent: Record<string, number>, items: { id: string, kind: 'detached' | 'override', component: string | null, fields: string[], isAnnotated: boolean }[] }} escapeHatches
 * @property {import('../adoption.js').AdoptionSummary} adoption `system` and
 *   `raw` count drawn layers; `rawByElement` is by layer type
 */

/**
 * @param {import('./collect.js').DesignSnapshot} snapshot
 * @returns {DesignScore}
 */
export function summarizeDesign(snapshot) {
  const SAMPLE_SIZE = 10;
  // Fields of an instance that are its API or its placement in the parent,
  // which is the parent's layout, as in CSS, rather than its look
  const API_FIELDS = [
    'annotations',
    'characters',
    'componentProperties',
    'constraints',
    'counterAxisSizingMode',
    'exportSettings',
    'height',
    'layoutAlign',
    'layoutGrow',
    'layoutPositioning',
    'layoutSizingHorizontal',
    'layoutSizingVertical',
    'name',
    'pluginData',
    'primaryAxisSizingMode',
    'reactions',
    'visible',
    'width',
    'x',
    'y',
  ];
  const CHECK_TITLES = {
    'design:color': 'Color variables or styles',
    'design:spacing': 'Spacing variables',
    'design:radius': 'Radius variables',
    'design:type': 'Text styles',
    'design:effects': 'Effect styles',
  };

  /** @type {Record<string, { total: number, violations: number, rules: Record<string, number>, files: Record<string, number> }>} */
  const tally = {};
  for (const id of Object.keys(CHECK_TITLES)) {
    tally[id] = { total: 0, violations: 0, rules: {}, files: {} };
  }

  /**
   * @param {string} check
   * @param {string} rule
   * @param {string} nodeId
   * @param {boolean} isBound
   */
  const count = (check, rule, nodeId, isBound) => {
    const entry = tally[check];
    entry.total += 1;
    if (isBound) {
      return;
    }
    entry.violations += 1;
    entry.rules[rule] = (entry.rules[rule] || 0) + 1;
    if (
      entry.files[nodeId] !== undefined ||
      Object.keys(entry.files).length < SAMPLE_SIZE
    ) {
      entry.files[nodeId] = (entry.files[nodeId] || 0) + 1;
    }
  };

  /** @type {DesignScore['escapeHatches']['items']} */
  const hatches = [];
  /** @type {Record<string, number>} */
  const rawByElement = {};
  let raw = 0;

  for (const node of snapshot.nodes) {
    for (const paint of node.fills) {
      count('design:color', `fill ${paint.type}`, node.id, paint.isBound);
    }
    for (const paint of node.strokes) {
      count('design:color', `stroke ${paint.type}`, node.id, paint.isBound);
    }
    for (const value of node.spacing) {
      count('design:spacing', value.field, node.id, value.isBound);
    }
    for (const value of node.radii) {
      count('design:radius', value.field, node.id, value.isBound);
    }
    if (node.text) {
      count('design:type', 'text style', node.id, node.text.isStyled);
    }
    if (node.effects) {
      count('design:effects', 'effect', node.id, node.effects.isBound);
    }
    if (node.isDetached) {
      hatches.push({
        id: node.id,
        kind: 'detached',
        component: null,
        fields: [],
        isAnnotated: node.isAnnotated,
      });
    }
    if (node.isLeaf) {
      raw += 1;
      rawByElement[node.type] = (rawByElement[node.type] || 0) + 1;
    }
  }

  /** @type {Record<string, number>} */
  const byComponent = {};
  /** @type {Record<string, number>} */
  const hatchesByComponent = {};
  let system = 0;

  for (const instance of snapshot.instances) {
    const visual = [];
    for (const override of instance.overrides) {
      for (const field of override.fields) {
        if (!API_FIELDS.includes(field) && !visual.includes(field)) {
          visual.push(field);
        }
      }
    }
    if (visual.length > 0) {
      hatches.push({
        id: instance.id,
        kind: 'override',
        component: instance.component,
        fields: visual.sort(),
        isAnnotated: instance.isAnnotated,
      });
      hatchesByComponent[instance.component] =
        (hatchesByComponent[instance.component] || 0) + 1;
    }
    if (instance.kind === 'system') {
      byComponent[instance.component] =
        (byComponent[instance.component] || 0) + 1;
      system += instance.layers;
    }
  }

  const checks = Object.keys(CHECK_TITLES).map((id) => ({
    id,
    title: CHECK_TITLES[id],
    applies: tally[id].total > 0,
    total: tally[id].total,
    violations: tally[id].violations,
    rules: tally[id].rules,
    files: tally[id].files,
  }));
  const applicable = checks.filter((check) => check.applies);
  const passed = applicable.filter((check) => check.violations === 0).length;

  return {
    medium: 'design',
    file: snapshot.file,
    roots: snapshot.roots,
    capturedAt: snapshot.capturedAt,
    nodes: snapshot.nodes.length,
    conformance: {
      rate: applicable.length === 0 ? null : passed / applicable.length,
      passed,
      applicable: applicable.length,
      violations: checks.reduce((total, check) => total + check.violations, 0),
      checks,
    },
    escapeHatches: {
      total: hatches.length,
      annotated: hatches.filter((hatch) => hatch.isAnnotated).length,
      byKind: {
        detached: hatches.filter((hatch) => hatch.kind === 'detached').length,
        override: hatches.filter((hatch) => hatch.kind === 'override').length,
      },
      byComponent: hatchesByComponent,
      items: hatches,
    },
    adoption: {
      rate: system + raw === 0 ? null : system / (system + raw),
      system,
      raw,
      byComponent,
      rawByElement,
    },
  };
}
