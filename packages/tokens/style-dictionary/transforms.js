import { formatOklch } from './color.js';
import {
  BASE_FONT_SIZE,
  FONT_FALLBACK,
  FONT_FALLBACK_OVERRIDES,
  PX_DIMENSION,
  VALUE_OVERRIDES,
} from './config.js';

// Style Dictionary transforms a primitive first, then re-runs transitive
// transforms on the semantic tokens that reference it. Each transform below
// therefore returns an already-converted string unchanged.

/** @param {{ value: number, places?: number }} options */
const trim = ({ value, places = 4 }) => String(Number(value.toFixed(places)));

/**
 * @param {{ value: unknown }} options A DTCG color object or a converted string
 * @returns {string}
 */
export function toCssColor({ value }) {
  if (typeof value === 'string') {
    return value;
  }
  const color = /** @type {{ hex: string, alpha?: number }} */ (value);
  const alpha =
    color.alpha === undefined
      ? ''
      : Math.round(color.alpha * 255)
          .toString(16)
          .padStart(2, '0');
  return formatOklch({ hex: `${color.hex}${alpha}` });
}

/**
 * @param {{ name: string, value: unknown }} options
 * @returns {string} `rem` by default, `px` for border widths, or an override
 */
export function toCssDimension({ name, value }) {
  const override = VALUE_OVERRIDES.get(name);
  if (override) {
    return override;
  }
  if (typeof value === 'string') {
    return value;
  }
  const { value: pixels } = /** @type {{ value: number }} */ (value);
  if (pixels === 0) {
    return '0';
  }
  return PX_DIMENSION.test(name)
    ? `${trim({ value: pixels })}px`
    : `${trim({ value: pixels / BASE_FONT_SIZE })}rem`;
}

/**
 * @param {{ value: unknown }} options
 * @returns {string}
 */
export function toCssDuration({ value }) {
  if (typeof value === 'string') {
    return value;
  }
  const { value: amount, unit } =
    /** @type {{ value: number, unit: string }} */ (value);
  return `${trim({ value: amount })}${unit}`;
}

/**
 * @param {{ value: unknown }} options
 * @returns {string}
 */
export function toCssCubicBezier({ value }) {
  if (typeof value === 'string') {
    return value;
  }
  return `cubic-bezier(${/** @type {number[]} */ (value).join(', ')})`;
}

/**
 * Figma stores numbers as 32-bit floats, so 1.2 arrives as 1.2000000476837158.
 *
 * @param {{ value: unknown }} options
 * @returns {string} The number rounded to four decimal places, without trailing zeros
 */
export function toCssNumber({ value }) {
  if (typeof value === 'string') {
    return value;
  }
  return trim({ value: Number(value) });
}

/**
 * @param {{ fallback?: string[]; value: unknown }} options
 * @returns {string} The family, quoted if needed, followed by the fallback stack
 */
export function toCssFontFamily({ fallback = FONT_FALLBACK, value }) {
  const family = String(value);
  if (family.includes(',')) {
    return family;
  }
  const quoted = /^[a-z-]+$/i.test(family) ? family : `"${family}"`;
  return [quoted, ...fallback].join(', ');
}

/**
 * Shadow lengths stay in px. Like border widths, they're visual weight, not
 * layout, so they shouldn't grow with the root font size.
 *
 * @param {{ value: unknown }} options A DTCG dimension or a converted string
 * @returns {string}
 */
function toCssShadowLength({ value }) {
  if (typeof value === 'string') {
    return value;
  }
  const { value: pixels } = /** @type {{ value: number }} */ (value);
  return pixels === 0 ? '0' : `${trim({ value: pixels })}px`;
}

/**
 * @param {{ value: unknown }} options A DTCG shadow (one layer or several) or a converted string
 * @returns {string} A box-shadow value
 */
export function toCssShadow({ value }) {
  if (typeof value === 'string') {
    return value;
  }
  const layers = /** @type {Record<string, unknown>[]} */ (
    Array.isArray(value) ? value : [value]
  );
  return layers
    .map((layer) =>
      [
        ...(layer.inset ? ['inset'] : []),
        ...[layer.offsetX, layer.offsetY, layer.blur, layer.spread].map(
          (length) => toCssShadowLength({ value: length }),
        ),
        toCssColor({ value: layer.color }),
      ].join(' '),
    )
    .join(', ');
}

/** @typedef {{ name: string, $type?: string, $value: unknown }} Token */

/** Style Dictionary transform definitions, registered under these names. */
export const transforms = {
  'dy/name': {
    type: 'name',
    /** @param {{ path: string[] }} token */
    transform: (token) => token.path.join('-'),
  },
  'dy/color': {
    type: 'value',
    transitive: true,
    /** @param {Token} token */
    filter: (token) => token.$type === 'color',
    /** @param {Token} token */
    transform: (token) => toCssColor({ value: token.$value }),
  },
  'dy/dimension': {
    type: 'value',
    transitive: true,
    /** @param {Token} token */
    filter: (token) => token.$type === 'dimension',
    /** @param {Token} token */
    transform: (token) =>
      toCssDimension({ name: token.name, value: token.$value }),
  },
  'dy/duration': {
    type: 'value',
    transitive: true,
    /** @param {Token} token */
    filter: (token) => token.$type === 'duration',
    /** @param {Token} token */
    transform: (token) => toCssDuration({ value: token.$value }),
  },
  'dy/cubic-bezier': {
    type: 'value',
    transitive: true,
    /** @param {Token} token */
    filter: (token) => token.$type === 'cubicBezier',
    /** @param {Token} token */
    transform: (token) => toCssCubicBezier({ value: token.$value }),
  },
  'dy/number': {
    type: 'value',
    transitive: true,
    /** @param {Token} token */
    filter: (token) => token.$type === 'number',
    /** @param {Token} token */
    transform: (token) => toCssNumber({ value: token.$value }),
  },
  'dy/shadow': {
    type: 'value',
    transitive: true,
    /** @param {Token} token */
    filter: (token) => token.$type === 'shadow',
    /** @param {Token} token */
    transform: (token) => toCssShadow({ value: token.$value }),
  },
  'dy/font-family': {
    type: 'value',
    transitive: true,
    /** @param {Token} token */
    filter: (token) => token.$type === 'fontFamily',
    /** @param {Token} token */
    transform: (token) =>
      toCssFontFamily({
        fallback: FONT_FALLBACK_OVERRIDES.get(token.path.join('-')),
        value: token.$value,
      }),
  },
};
