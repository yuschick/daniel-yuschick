import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';
import { runInNewContext } from 'node:vm';

const code = await readFile(new URL('code.js', import.meta.url), 'utf8');

const variables = [
  { id: 'page-dark', name: 'dy/color/surface/page' },
  { id: 'page-light', name: 'dy/light/color/surface/page' },
  { id: 'primitive', name: 'dy/color/gray/50' },
];
const styles = [
  { id: 'high-dark', name: 'dy/elevation/high' },
  { id: 'high-light', name: 'dy/light/elevation/high' },
];

const createPaint = (id) => ({
  type: 'SOLID',
  opacity: 0.5,
  boundVariables: { color: { type: 'VARIABLE_ALIAS', id } },
});

const createLayer = ({ fill, effectStyleId = '' }) => ({
  type: 'FRAME',
  fills: [createPaint(fill)],
  strokes: [],
  effectStyleId,
  async setEffectStyleIdAsync(id) {
    this.effectStyleId = id;
  },
});

/** Runs the plugin against a minimal Figma and resolves with its message. */
const runPlugin = ({ command, selection }) =>
  new Promise((resolve) => {
    runInNewContext(code, {
      figma: {
        command,
        mixed: Symbol('mixed'),
        currentPage: { selection },
        closePlugin: resolve,
        getLocalEffectStylesAsync: async () => styles,
        variables: {
          getLocalVariablesAsync: async () => variables,
          setBoundVariableForPaint: (paint, field, variable) => ({
            ...paint,
            boundVariables: { [field]: { id: variable.id } },
          }),
        },
      },
    });
  });

describe('theme switcher', () => {
  it('rebinds colors and elevation to light, keeping paint opacity', async () => {
    const layer = createLayer({
      fill: 'page-dark',
      effectStyleId: 'high-dark',
    });

    assert.match(
      await runPlugin({ command: 'light', selection: [layer] }),
      /Switched 1 layers to light/,
    );
    assert.equal(layer.fills[0].boundVariables.color.id, 'page-light');
    assert.equal(layer.fills[0].opacity, 0.5);
    assert.equal(layer.effectStyleId, 'high-light');
  });

  it('switches back to dark', async () => {
    const layer = createLayer({ fill: 'page-light' });

    await runPlugin({ command: 'dark', selection: [layer] });
    assert.equal(layer.fills[0].boundVariables.color.id, 'page-dark');
  });

  it('leaves variables without a counterpart alone', async () => {
    const layer = createLayer({ fill: 'primitive' });

    await runPlugin({ command: 'light', selection: [layer] });
    assert.equal(layer.fills[0].boundVariables.color.id, 'primitive');
  });

  it('asks for a selection when there is none', async () => {
    assert.match(
      await runPlugin({ command: 'light', selection: [] }),
      /Select the frames/,
    );
  });
});
