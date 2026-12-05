// Read-only Figma Plugin API script for use_figma. Replace the placeholders
// before running:
// - __COLLECTION_ID__ = LIST: lists every collection with its fingerprint
// - __COLLECTION_ID__ = a collection ID: exports one slice of it, from
//   __OFFSET__, at most __LIMIT__ variables
// Local effect styles are listed and exported as one more collection, ID
// EffectStyles, so they get the same fingerprint, reuse and hash checks.
const COLLECTION_ID = '__COLLECTION_ID__';
const OFFSET = Number('__OFFSET__');
const LIMIT = Number('__LIMIT__');

// Collections that resolve references but never ship to CSS (HIDDEN_FILE in
// packages/tokens/style-dictionary/config.js). Their descriptions only
// document Figma, so they're left out of the export.
const HIDDEN_COLLECTIONS = new Set(['Portfolio Primitives', 'Portfolio Theme']);

// Identical to packages/tokens/scripts/hash.js. The converter re-hashes each
// saved result and refuses to run if it no longer matches.
function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

// Identical to fingerprintCollection in packages/tokens/scripts/sync-plan.js:
// the whole collection, variables sorted by ID so reordering in Figma
// doesn't count as a change.
function fingerprint({ collection, total, variables }) {
  const sorted = [...variables].sort((first, second) =>
    first.id < second.id ? -1 : first.id > second.id ? 1 : 0,
  );
  return fnv1a(JSON.stringify({ collection, total, variables: sorted }));
}

const toHex = (channel) =>
  Math.round(channel * 255)
    .toString(16)
    .padStart(2, '0');

const toHexColor = ({ r, g, b, a }) =>
  `#${toHex(r)}${toHex(g)}${toHex(b)}${a < 1 ? toHex(a) : ''}`;

// Effect styles aren't a variable collection in Figma. They're exported in
// the same shape, one "variable" per style with its visible effects as the
// value, so the converter, fingerprint and reuse treat them alike.
const EFFECT_STYLES = {
  id: 'EffectStyles',
  name: 'Effects',
  modes: ['Default'],
};

function exportEffect(effect) {
  const bound = effect.boundVariables ?? {};
  const read = (field, value) =>
    bound[field] ? { alias: bound[field].id } : value;
  return {
    type: effect.type,
    color: bound.color
      ? { alias: bound.color.id }
      : effect.color && toHexColor(effect.color),
    offsetX: read('offsetX', effect.offset?.x),
    offsetY: read('offsetY', effect.offset?.y),
    radius: read('radius', effect.radius),
    spread: read('spread', effect.spread ?? 0),
  };
}

async function exportEffectStyles({ offset, limit }) {
  const styles = await figma.getLocalEffectStylesAsync();
  return {
    collection: EFFECT_STYLES,
    total: styles.length,
    offset,
    variables: styles.slice(offset, offset + limit).map((style) => ({
      id: style.id,
      name: style.name,
      type: 'EFFECT',
      description: style.description,
      scopes: [],
      values: {
        Default: style.effects
          .filter((effect) => effect.visible !== false)
          .map(exportEffect),
      },
    })),
  };
}

async function exportCollection({ collection, offset, limit }) {
  const modeNames = Object.fromEntries(
    collection.modes.map((mode) => [mode.modeId, mode.name]),
  );
  const isHidden = HIDDEN_COLLECTIONS.has(collection.name);

  const variables = [];
  for (const variableId of collection.variableIds.slice(
    offset,
    offset + limit,
  )) {
    const variable = await figma.variables.getVariableByIdAsync(variableId);
    const values = {};
    for (const [modeId, value] of Object.entries(variable.valuesByMode)) {
      let exported = value;
      if (
        value &&
        typeof value === 'object' &&
        value.type === 'VARIABLE_ALIAS'
      ) {
        exported = { alias: value.id };
      } else if (variable.resolvedType === 'COLOR') {
        exported = toHexColor(value);
      }
      values[modeNames[modeId]] = exported;
    }
    variables.push({
      id: variable.id,
      name: variable.name,
      type: variable.resolvedType,
      description: isHidden ? '' : variable.description,
      scopes: variable.scopes,
      values,
    });
  }

  return {
    collection: {
      id: collection.id,
      name: collection.name,
      modes: collection.modes.map((mode) => mode.name),
    },
    total: collection.variableIds.length,
    offset,
    variables,
  };
}

let payload;
if (COLLECTION_ID === 'LIST') {
  const collections = [];
  for (const collection of await figma.variables.getLocalVariableCollectionsAsync()) {
    const full = await exportCollection({
      collection,
      offset: 0,
      limit: collection.variableIds.length,
    });
    collections.push({
      ...full.collection,
      total: full.total,
      fingerprint: fingerprint(full),
    });
  }
  const effects = await exportEffectStyles({ offset: 0, limit: Infinity });
  if (effects.total > 0) {
    collections.push({
      ...effects.collection,
      total: effects.total,
      fingerprint: fingerprint(effects),
    });
  }
  payload = { collections };
} else if (COLLECTION_ID === EFFECT_STYLES.id) {
  payload = await exportEffectStyles({ offset: OFFSET, limit: LIMIT });
} else {
  const collection =
    await figma.variables.getVariableCollectionByIdAsync(COLLECTION_ID);
  payload = await exportCollection({
    collection,
    offset: OFFSET,
    limit: LIMIT,
  });
}

return { hash: fnv1a(JSON.stringify(payload)), payload };
