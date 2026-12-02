import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  applyFluidTokens,
  checkFontSizeRatio,
  parseRem,
  toFluidClamp,
} from './fluid.js';

// 390px → 1440px at the 16px base
const range = { compact: 24.375, wide: 90 };

/**
 * Reads the clamp() back at a viewport width, to prove the ends land exactly.
 *
 * @param {{ clamp: string, viewport: number }} options Viewport in rem
 */
const evaluate = ({ clamp, viewport }) => {
  const match =
    /^clamp\(([\d.]+)rem, (?:([\d.]+)rem ([+-]) )?(-?)([\d.]+)vi, ([\d.]+)rem\)$/.exec(
      clamp,
    );
  if (!match) {
    throw new Error(`Unexpected clamp: ${clamp}`);
  }
  const [, lower, intercept = '0', operator, sign, slope, upper] = match;
  const direction = operator === '-' || sign === '-' ? -1 : 1;
  const preferred =
    Number(intercept) + direction * (Number(slope) / 100) * viewport;
  return Math.min(Math.max(preferred, Number(lower)), Number(upper));
};

describe('parseRem', () => {
  it('reads rem lengths and zero', () => {
    assert.equal(parseRem({ value: '1.5rem' }), 1.5);
    assert.equal(parseRem({ value: '0' }), 0);
  });

  it('refuses any other unit', () => {
    assert.equal(parseRem({ value: '2px' }), undefined);
    assert.equal(parseRem({ value: '50%' }), undefined);
  });
});

describe('toFluidClamp', () => {
  it('scales up from the compact end to the wide end', () => {
    const clamp = toFluidClamp({ compact: 3, wide: 7, range });
    assert.equal(clamp, 'clamp(3rem, 1.5143rem + 6.0952vi, 7rem)');
    assert.ok(
      Math.abs(evaluate({ clamp, viewport: range.compact }) - 3) < 1e-3,
    );
    assert.ok(Math.abs(evaluate({ clamp, viewport: range.wide }) - 7) < 1e-3);
  });

  it('scales down when the compact end is larger, smaller bound first', () => {
    const clamp = toFluidClamp({ compact: 0.8125, wide: 0.75, range });
    assert.equal(clamp, 'clamp(0.75rem, 0.8357rem - 0.0952vi, 0.8125rem)');
    assert.ok(
      Math.abs(evaluate({ clamp, viewport: range.compact }) - 0.8125) < 1e-3,
    );
    assert.ok(
      Math.abs(evaluate({ clamp, viewport: range.wide }) - 0.75) < 1e-3,
    );
  });

  it('holds each end outside the range', () => {
    const clamp = toFluidClamp({ compact: 1.5, wide: 3, range });
    assert.equal(evaluate({ clamp, viewport: 20 }), 1.5);
    assert.equal(evaluate({ clamp, viewport: 120 }), 3);
  });
});

describe('checkFontSizeRatio', () => {
  it('allows ends up to 2.5× apart, in either direction', () => {
    assert.equal(
      checkFontSizeRatio({ name: 'dy-font-size-x', compact: 2, wide: 5 }),
      undefined,
    );
    assert.equal(
      checkFontSizeRatio({ name: 'dy-font-size-x', compact: 5, wide: 2 }),
      undefined,
    );
  });

  it('refuses a wider range, naming WCAG 1.4.4', () => {
    assert.match(
      checkFontSizeRatio({ name: 'dy-font-size-x', compact: 2, wide: 7 }) ?? '',
      /--dy-font-size-x: .*3\.5× .*over the 2\.5× limit.*WCAG 1\.4\.4/,
    );
  });
});

describe('applyFluidTokens', () => {
  /** @param {{ name: string, value: string, file?: string }} options */
  const token = ({ name, value, file = 'typography.json' }) => ({
    name,
    $type: 'dimension',
    $value: value,
    filePath: `src/${file}`,
  });
  const rangeTokens = [
    token({
      name: 'dy-viewport-compact',
      value: '24.375rem',
      file: 'foundation.json',
    }),
    token({
      name: 'dy-viewport-wide',
      value: '90rem',
      file: 'foundation.json',
    }),
  ];
  /** @param {{ value: string }} options */
  const compact = ({ value }) =>
    token({
      name: 'dy-compact-font-size-display-xl',
      value,
      file: 'compact.json',
    });

  it('leaves tokens alone when nothing is fluid', () => {
    const tokens = [token({ name: 'dy-font-size-body-m', value: '1rem' })];
    const result = applyFluidTokens({ tokens });
    assert.equal(result.tokens, tokens);
    assert.equal(result.range, undefined);
    assert.deepEqual(result.problems, []);
  });

  it('rewrites the wide token as a clamp and documents both ends', () => {
    const result = applyFluidTokens({
      tokens: [
        ...rangeTokens,
        token({ name: 'dy-font-size-display-xl', value: '7rem' }),
        compact({ value: '3rem' }),
      ],
    });
    assert.deepEqual(result.problems, []);
    assert.equal(
      result.tokens.find((entry) => entry.name === 'dy-font-size-display-xl')
        ?.$value,
      'clamp(3rem, 1.5143rem + 6.0952vi, 7rem)',
    );
    assert.deepEqual(result.fluid.get('dy-font-size-display-xl'), {
      compact: '3rem',
      wide: '7rem',
    });
    assert.deepEqual(result.range, { compact: '24.375rem', wide: '90rem' });
  });

  it('keeps equal ends a static value', () => {
    const result = applyFluidTokens({
      tokens: [
        ...rangeTokens,
        token({ name: 'dy-font-size-display-xl', value: '7rem' }),
        compact({ value: '7rem' }),
      ],
    });
    assert.equal(
      result.tokens.find((entry) => entry.name === 'dy-font-size-display-xl')
        ?.$value,
      '7rem',
    );
    assert.equal(result.fluid.size, 0);
  });

  it('reports a compact token with no wide twin', () => {
    const result = applyFluidTokens({
      tokens: [...rangeTokens, compact({ value: '3rem' })],
    });
    assert.match(
      result.problems.join('\n'),
      /--dy-compact-font-size-display-xl has no wide token.*--dy-font-size-display-xl/,
    );
  });

  it('reports a missing range', () => {
    const result = applyFluidTokens({
      tokens: [
        token({ name: 'dy-font-size-display-xl', value: '7rem' }),
        compact({ value: '3rem' }),
      ],
    });
    assert.match(result.problems.join('\n'), /--dy-viewport-compact/);
  });

  it('reports ends that aren’t both rem', () => {
    const result = applyFluidTokens({
      tokens: [
        ...rangeTokens,
        token({ name: 'dy-font-size-display-xl', value: '112px' }),
        compact({ value: '3rem' }),
      ],
    });
    assert.match(result.problems.join('\n'), /must both be rem dimensions/);
  });

  it('reports an unsafe font size ratio but not one for space', () => {
    const result = applyFluidTokens({
      tokens: [
        ...rangeTokens,
        token({ name: 'dy-font-size-display-xl', value: '7rem' }),
        compact({ value: '2rem' }),
        token({
          name: 'dy-space-layout-page-inline',
          value: '3rem',
          file: 'space.json',
        }),
        token({
          name: 'dy-compact-space-layout-page-inline',
          value: '0.5rem',
          file: 'compact.json',
        }),
      ],
    });
    assert.equal(result.problems.length, 1);
    assert.match(result.problems[0] ?? '', /--dy-font-size-display-xl/);
  });
});
