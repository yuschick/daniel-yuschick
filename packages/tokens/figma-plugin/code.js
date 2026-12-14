// Rebinds the selected layers between the Portfolio Color (dark) and Portfolio
// Light variables, which mirror each other's paths. Figma's own mode switch
// needs a paid plan; this works on the free one. See README.md.
/* global figma -- the plugin API Figma provides */

/** Enough passes for nested slots; each pass reaches the layers the last rebuilt. */
const MAX_PASSES = 20;

const PREFIXES = {
  dark: { color: 'dy/color/', effect: 'dy/elevation/' },
  light: { color: 'dy/light/color/', effect: 'dy/light/elevation/' },
};

/**
 * Pairs each item of the other theme with its counterpart by path.
 *
 * @param {{ items: { id: string, name: string }[], from: string, to: string }} options
 * @returns {Map<string, any>} Source ID → target item
 */
function pairByPath({ items, from, to }) {
  const byName = new Map(items.map((item) => [item.name, item]));

  return new Map(
    items.flatMap((item) => {
      const target = item.name.startsWith(from)
        ? byName.get(to + item.name.slice(from.length))
        : undefined;
      return target ? [[item.id, target]] : [];
    }),
  );
}

/**
 * @param {{ paints: readonly any[], variables: Map<string, any> }} options
 * @returns {any[] | undefined} The rebound paints, or undefined when none changed
 */
function swapPaints({ paints, variables }) {
  let hasChanged = false;

  const swapped = paints.map((paint) => {
    if (paint.type === 'SOLID') {
      const target = variables.get(paint.boundVariables?.color?.id);
      if (!target) {
        return paint;
      }
      hasChanged = true;
      return figma.variables.setBoundVariableForPaint(paint, 'color', target);
    }
    if (!paint.gradientStops) {
      return paint;
    }
    const gradientStops = paint.gradientStops.map((stop) => {
      const target = variables.get(stop.boundVariables?.color?.id);
      if (!target) {
        return stop;
      }
      hasChanged = true;
      return {
        ...stop,
        boundVariables: {
          color: { type: 'VARIABLE_ALIAS', id: target.id },
        },
      };
    });
    return { ...paint, gradientStops };
  });

  return hasChanged ? swapped : undefined;
}

/**
 * @param {{ node: any, variables: Map<string, any>, styles: Map<string, any> }} options
 * @returns {Promise<boolean>} Whether anything on the layer changed
 */
async function switchLayer({ node, variables, styles }) {
  let hasChanged = false;

  for (const field of ['fills', 'strokes']) {
    if (Array.isArray(node[field])) {
      const paints = swapPaints({ paints: node[field], variables });
      if (paints) {
        node[field] = paints;
        hasChanged = true;
      }
    }
  }

  // Text with more than one color reports its fills as figma.mixed
  if (node.type === 'TEXT' && node.fills === figma.mixed) {
    for (const segment of node.getStyledTextSegments(['fills'])) {
      const paints = swapPaints({ paints: segment.fills, variables });
      if (paints) {
        node.setRangeFills(segment.start, segment.end, paints);
        hasChanged = true;
      }
    }
  }

  const style = styles.get(node.effectStyleId);
  if (style) {
    await node.setEffectStyleIdAsync(style.id);
    hasChanged = true;
  }

  return hasChanged;
}

/**
 * Figma sometimes collapses a filling instance when the layers in its slot are
 * rebuilt. Hugging and filling again recalculates its height. A row of filling
 * cards takes the height of the last one set, so the tallest goes last.
 *
 * @param {{ root: any }} options
 */
function refreshLayout({ root }) {
  const instances = root.findAll(
    (node) =>
      node.type === 'INSTANCE' &&
      node.layoutMode === 'VERTICAL' &&
      node.layoutSizingVertical === 'FILL',
  );

  for (const instance of instances) {
    if (!instance.removed) {
      instance.layoutSizingVertical = 'HUG';
    }
  }

  const byHeight = instances
    .filter((instance) => !instance.removed)
    .map((instance) => ({ instance, height: instance.height }))
    .sort((first, second) => first.height - second.height);

  for (const { instance } of byHeight) {
    if (!instance.removed) {
      instance.layoutSizingVertical = 'FILL';
    }
  }
}

/**
 * Overriding a layer in an instance's slot makes Figma rebuild its siblings, so
 * their handles go stale mid-pass. Passes repeat until one changes nothing.
 *
 * @param {{ root: any, variables: Map<string, any>, styles: Map<string, any> }} options
 * @returns {Promise<number>} How many layers changed
 */
async function switchRoot({ root, variables, styles }) {
  let total = 0;

  for (let pass = 0; pass < MAX_PASSES; pass += 1) {
    let changedCount = 0;
    const layers = 'findAll' in root ? [root, ...root.findAll()] : [root];

    for (const node of layers) {
      if (!node.removed && (await switchLayer({ node, variables, styles }))) {
        changedCount += 1;
      }
    }
    total += changedCount;
    if (changedCount === 0) {
      break;
    }
  }

  // Even when nothing changed: a component edit can collapse its instances too
  if ('findAll' in root) {
    refreshLayout({ root });
  }
  return total;
}

/**
 * @param {{ nodes: readonly any[], theme: 'dark' | 'light' }} options
 * @returns {Promise<number>} How many layers changed
 */
async function switchTheme({ nodes, theme }) {
  const from = PREFIXES[theme === 'light' ? 'dark' : 'light'];
  const to = PREFIXES[theme];
  const variables = pairByPath({
    items: await figma.variables.getLocalVariablesAsync('COLOR'),
    from: from.color,
    to: to.color,
  });
  const styles = pairByPath({
    items: await figma.getLocalEffectStylesAsync(),
    from: from.effect,
    to: to.effect,
  });
  let total = 0;

  for (const root of nodes) {
    total += await switchRoot({ root, variables, styles });
  }
  return total;
}

async function main() {
  const theme = figma.command === 'light' ? 'light' : 'dark';
  const nodes = figma.currentPage.selection;

  if (nodes.length === 0) {
    figma.closePlugin('Select the frames or components to switch first.');
    return;
  }

  try {
    const changedCount = await switchTheme({ nodes, theme });
    figma.closePlugin(
      `Switched ${String(changedCount)} layers to ${theme}. Undo reverts it.`,
    );
  } catch (error) {
    figma.closePlugin(`Couldn't switch to ${theme}: ${String(error)}`);
  }
}

main();
