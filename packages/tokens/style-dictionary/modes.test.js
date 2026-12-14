import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { applyLightTokens, toLightDark } from './modes.js';

const LIGHT = 'oklch(0.95 0.01 45)';
const DARK = 'oklch(0.19 0.01 290)';

const createToken = ({ name, value }) => ({
  name,
  $type: 'color',
  $value: value,
  filePath: 'color.dark.json',
});
const isThemed = ({ token }) => token.name.includes('-color-');
const apply = (entries) =>
  applyLightTokens({
    tokens: Object.entries(entries).map(([name, value]) =>
      createToken({ name, value }),
    ),
    isThemed,
  });

describe('toLightDark', () => {
  it('pairs two colors, light first', () => {
    assert.equal(
      toLightDark({ light: LIGHT, dark: DARK }),
      `light-dark(${LIGHT}, ${DARK})`,
    );
  });

  it('keeps a color that is the same in both modes as it is', () => {
    assert.equal(toLightDark({ light: DARK, dark: DARK }), DARK);
  });

  it('pairs only the colors of a shadow', () => {
    assert.equal(
      toLightDark({
        light: '0 8px 24px 0 oklch(0 0 0 / 0.2)',
        dark: '0 8px 24px 0 oklch(0 0 0 / 0.6)',
      }),
      '0 8px 24px 0 light-dark(oklch(0 0 0 / 0.2), oklch(0 0 0 / 0.6))',
    );
  });

  it('refuses shadows whose lengths differ, which light-dark() cannot express', () => {
    assert.equal(
      toLightDark({
        light: `0 4px 24px 0 ${LIGHT}`,
        dark: `0 8px 24px 0 ${DARK}`,
      }),
      undefined,
    );
  });
});

describe('applyLightTokens', () => {
  it('changes nothing without light tokens', () => {
    const { tokens, modeValues, problems } = apply({ 'dy-color-page': DARK });
    assert.equal(tokens[0]?.$value, DARK);
    assert.equal(modeValues.size, 0);
    assert.deepEqual(problems, []);
  });

  it('rewrites the dark token and keeps the value of each mode', () => {
    const { tokens, modeValues, problems } = apply({
      'dy-color-page': DARK,
      'dy-light-color-page': LIGHT,
    });
    assert.equal(tokens[0]?.$value, `light-dark(${LIGHT}, ${DARK})`);
    assert.deepEqual(modeValues.get('dy-color-page'), {
      light: LIGHT,
      dark: DARK,
    });
    assert.deepEqual(problems, []);
  });

  it('reports a light token with nothing to pair with', () => {
    const { problems } = apply({ 'dy-light-color-page': LIGHT });
    assert.match(problems[0] ?? '', /no dark token.*expected --dy-color-page/);
  });

  it('reports a themed token with no light value', () => {
    const { problems } = apply({
      'dy-color-page': DARK,
      'dy-color-text': LIGHT,
      'dy-light-color-page': LIGHT,
    });
    assert.deepEqual(problems, [
      '--dy-color-text has no light value: expected --dy-light-color-text.',
    ]);
  });

  it('reports values that differ in more than color', () => {
    const { problems } = apply({
      'dy-color-edge': `0 8px ${DARK}`,
      'dy-light-color-edge': `0 4px ${LIGHT}`,
    });
    assert.match(problems[0] ?? '', /only its colors may differ/);
  });
});
