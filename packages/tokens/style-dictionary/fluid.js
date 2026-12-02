import {
  COMPACT_PREFIX,
  FLUID_FONT_SIZE,
  FLUID_RANGE,
  FLUID_UNIT,
  MAX_FLUID_FONT_RATIO,
} from './config.js';

/**
 * @typedef {{ name: string, $type?: string, $value: unknown, $description?: string, filePath: string }} FluidSourceToken
 * @typedef {{ compact: string, wide: string }} FluidEnds Each end as a CSS length
 */

/** @param {{ value: number }} options */
const trim = ({ value }) => String(Number(value.toFixed(4)));

/**
 * @param {{ value: unknown }} options A converted dimension, e.g. `1.5rem` or `0`
 * @returns {number | undefined} The length in rem, or undefined for any other unit
 */
export function parseRem({ value }) {
  if (value === '0') {
    return 0;
  }
  const match = /^(-?\d*\.?\d+)rem$/.exec(String(value));
  return match ? Number(match[1]) : undefined;
}

/**
 * A clamp() that reaches `compact` at the compact viewport and `wide` at the
 * wide one, interpolating linearly between them and holding outside. Either
 * end may be the larger: a size that grows on narrow screens gets a negative
 * slope. clamp() always takes its smaller bound first.
 *
 * @param {{ compact: number, wide: number, range: { compact: number, wide: number } }} options Lengths in rem
 * @returns {string}
 */
export function toFluidClamp({ compact, wide, range }) {
  const slope = (wide - compact) / (range.wide - range.compact);
  const intercept = compact - slope * range.compact;
  // 1vi is 1/100 of the viewport, so a slope per rem of viewport is ×100 in vi
  const viewportTerm = `${trim({ value: Math.abs(slope * 100) })}${FLUID_UNIT}`;
  const preferred =
    intercept === 0
      ? `${slope < 0 ? '-' : ''}${viewportTerm}`
      : `${trim({ value: intercept })}rem ${slope < 0 ? '-' : '+'} ${viewportTerm}`;

  return `clamp(${trim({ value: Math.min(compact, wide) })}rem, ${preferred}, ${trim({ value: Math.max(compact, wide) })}rem)`;
}

/**
 * The zoom-safety check from `defensive-css/no-unsafe-clamp-font-size`, applied
 * to a token's two ends: both in rem, and the larger at most
 * MAX_FLUID_FONT_RATIO times the smaller.
 *
 * @param {{ name: string, compact: number, wide: number }} options Lengths in rem
 * @returns {string | undefined} The problem, if any
 */
export function checkFontSizeRatio({ name, compact, wide }) {
  const smaller = Math.min(compact, wide);
  const larger = Math.max(compact, wide);
  const ratio = smaller > 0 ? larger / smaller : Number.POSITIVE_INFINITY;
  if (ratio <= MAX_FLUID_FONT_RATIO) {
    return undefined;
  }
  return `--${name}: its larger end (${trim({ value: larger })}rem) is ${trim({ value: ratio })}× its smaller (${trim({ value: smaller })}rem), over the ${String(MAX_FLUID_FONT_RATIO)}× limit, so text may not reach 200% at 500% zoom (WCAG 1.4.4).`;
}

/**
 * Pairs every `dy-compact-*` token with the token it shadows and rewrites that
 * token's value as a clamp(). Ends that are equal stay a static value.
 *
 * @template {FluidSourceToken} Token
 * @param {{ tokens: Token[] }} options Every resolved token, hidden ones included
 * @returns {{ tokens: Token[], fluid: Map<string, FluidEnds>, range: FluidEnds | undefined, problems: string[] }}
 */
export function applyFluidTokens({ tokens }) {
  const compactTokens = tokens.filter((token) =>
    token.name.startsWith(COMPACT_PREFIX),
  );
  /** @type {Map<string, FluidEnds>} */
  const fluid = new Map();
  if (compactTokens.length === 0) {
    return { tokens, fluid, range: undefined, problems: [] };
  }

  /** @type {string[]} */
  const problems = [];
  const byName = new Map(tokens.map((token) => [token.name, token]));
  const rangeTokens = {
    compact: byName.get(FLUID_RANGE.compact),
    wide: byName.get(FLUID_RANGE.wide),
  };
  const range = {
    compact: parseRem({ value: rangeTokens.compact?.$value }),
    wide: parseRem({ value: rangeTokens.wide?.$value }),
  };
  if (range.compact === undefined || range.wide === undefined) {
    return {
      tokens,
      fluid,
      range: undefined,
      problems: [
        `Fluid tokens need --${FLUID_RANGE.compact} and --${FLUID_RANGE.wide} as rem dimensions (Figma's dy/viewport/compact and dy/viewport/wide).`,
      ],
    };
  }
  if (range.compact >= range.wide) {
    problems.push(
      `--${FLUID_RANGE.compact} (${String(rangeTokens.compact?.$value)}) must be narrower than --${FLUID_RANGE.wide} (${String(rangeTokens.wide?.$value)}).`,
    );
  }

  /** @type {Map<string, unknown>} */
  const fluidValues = new Map();
  for (const compactToken of compactTokens) {
    const name = `dy-${compactToken.name.slice(COMPACT_PREFIX.length)}`;
    const target = byName.get(name);
    if (!target) {
      problems.push(
        `--${compactToken.name} has no wide token to pair with: expected --${name}.`,
      );
      continue;
    }
    const compact = parseRem({ value: compactToken.$value });
    const wide = parseRem({ value: target.$value });
    if (compact === undefined || wide === undefined) {
      problems.push(
        `--${name}: fluid ends must both be rem dimensions, got ${String(compactToken.$value)} and ${String(target.$value)}.`,
      );
      continue;
    }
    if (compact === wide) {
      continue;
    }
    if (FLUID_FONT_SIZE.test(name)) {
      const problem = checkFontSizeRatio({ name, compact, wide });
      if (problem) {
        problems.push(problem);
      }
    }
    fluid.set(name, {
      compact: String(compactToken.$value),
      wide: String(target.$value),
    });
    fluidValues.set(name, toFluidClamp({ compact, wide, range }));
  }

  return {
    tokens: tokens.map((token) =>
      fluidValues.has(token.name)
        ? { ...token, $value: fluidValues.get(token.name) }
        : token,
    ),
    fluid,
    range: {
      compact: String(rangeTokens.compact?.$value),
      wide: String(rangeTokens.wide?.$value),
    },
    problems,
  };
}
