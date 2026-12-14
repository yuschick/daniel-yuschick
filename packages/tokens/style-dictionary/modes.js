import { LIGHT_PREFIX } from './config.js';

/**
 * @typedef {{ name: string, $type?: string, $value: unknown, $description?: string, filePath: string }} ModeSourceToken
 * @typedef {Record<string, string>} ModeValues A token's CSS value in each color mode
 */

const COLOR_VALUE = /oklch\([^)]*\)/g;

/**
 * One CSS value that follows `color-scheme`. `light-dark()` accepts only
 * colors, so a shadow keeps its shared lengths outside it and each of its
 * colors is paired on its own.
 *
 * @param {{ light: string, dark: string }} options
 * @returns {string | undefined} undefined when more than the colors differ
 */
export function toLightDark({ light, dark }) {
  const lightColors = light.match(COLOR_VALUE) ?? [];

  if (light.replace(COLOR_VALUE, '') !== dark.replace(COLOR_VALUE, '')) {
    return undefined;
  }

  let index = 0;
  return dark.replace(COLOR_VALUE, (darkColor) => {
    const lightColor = lightColors[index];
    index += 1;
    return lightColor === darkColor
      ? darkColor
      : `light-dark(${String(lightColor)}, ${darkColor})`;
  });
}

/**
 * Pairs every `dy-light-*` token with the dark token it mirrors and rewrites
 * that token's value with light-dark(). Once one light token exists, every
 * themed token needs one, so a color can't go missing from a mode unnoticed.
 *
 * @template {ModeSourceToken} Token
 * @param {{ tokens: Token[], isThemed: (options: { token: Token }) => boolean }} options Every resolved token, hidden ones included
 * @returns {{ tokens: Token[], modeValues: Map<string, ModeValues>, problems: string[] }} `modeValues` is empty without light tokens
 */
export function applyLightTokens({ tokens, isThemed }) {
  const lightTokens = tokens.filter((token) =>
    token.name.startsWith(LIGHT_PREFIX),
  );
  /** @type {Map<string, ModeValues>} */
  const modeValues = new Map();
  if (lightTokens.length === 0) {
    return { tokens, modeValues, problems: [] };
  }

  /** @type {string[]} */
  const problems = [];
  const byName = new Map(tokens.map((token) => [token.name, token]));
  /** @type {Map<string, string>} */
  const combined = new Map();

  for (const lightToken of lightTokens) {
    const name = `dy-${lightToken.name.slice(LIGHT_PREFIX.length)}`;
    const target = byName.get(name);
    if (!target || !isThemed({ token: target })) {
      problems.push(
        `--${lightToken.name} has no dark token to pair with: expected --${name}.`,
      );
      continue;
    }
    const light = String(lightToken.$value);
    const dark = String(target.$value);
    const value = toLightDark({ light, dark });
    if (value === undefined) {
      problems.push(
        `--${name}: only its colors may differ between modes, got ${light} (light) and ${dark} (dark).`,
      );
      continue;
    }
    modeValues.set(name, { light, dark });
    combined.set(name, value);
  }

  for (const token of tokens) {
    const isMissing =
      isThemed({ token }) &&
      !token.name.startsWith(LIGHT_PREFIX) &&
      !byName.has(`${LIGHT_PREFIX}${token.name.slice('dy-'.length)}`);
    if (isMissing) {
      problems.push(
        `--${token.name} has no light value: expected --${LIGHT_PREFIX}${token.name.slice('dy-'.length)}.`,
      );
    }
  }

  return {
    tokens: tokens.map((token) =>
      combined.has(token.name)
        ? { ...token, $value: combined.get(token.name) }
        : token,
    ),
    modeValues,
    problems,
  };
}
