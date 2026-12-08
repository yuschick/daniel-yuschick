import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { collectDesign, collectorCode } from './collect.js';
import { summarizeDesign } from './summarize.js';

/*
 ** A small Figma document, shaped like the Plugin API's nodes: a page frame
 ** holding a system Button, an app pattern from a "Patterns" section, and
 ** some hand-drawn layers.
 */

const page = { type: 'PAGE', name: 'Portfolio', parent: null };
const patterns = { type: 'SECTION', name: 'Patterns — Shell', parent: page };
const buttonSet = { type: 'COMPONENT_SET', name: 'Button', parent: page };
const buttonMain = {
  type: 'COMPONENT',
  name: 'Variant=Primary',
  parent: buttonSet,
};
const headerMain = { type: 'COMPONENT', name: 'SiteHeader', parent: patterns };

const solid = (isBound) => ({
  type: 'SOLID',
  ...(isBound ? { boundVariables: { color: { id: 'v' } } } : {}),
});

function buildDocument() {
  const label = {
    id: '1:4',
    type: 'TEXT',
    textStyleId: 'S:label',
    fills: [solid(true)],
  };
  const button = {
    id: '1:3',
    type: 'INSTANCE',
    children: [label],
    overrides: [
      { id: '1:3', overriddenFields: ['characters', 'width'] },
      { id: '1:4', overriddenFields: ['fills'] },
    ],
    getMainComponentAsync: async () => buttonMain,
  };
  const headerTitle = {
    id: '1:6',
    type: 'TEXT',
    textStyleId: '',
    fills: [solid(false)],
  };
  const header = {
    id: '1:5',
    type: 'INSTANCE',
    children: [headerTitle],
    overrides: [],
    getMainComponentAsync: async () => headerMain,
  };
  const card = {
    id: '1:7',
    type: 'FRAME',
    layoutMode: 'VERTICAL',
    paddingTop: 16,
    paddingBottom: 0,
    itemSpacing: 8,
    topLeftRadius: 4,
    boundVariables: { paddingTop: { id: 'v' } },
    detachedInfo: { type: 'local', componentId: '9:9' },
    annotations: [{ label: 'Detached until Card ships' }],
    fills: [solid(true), { type: 'IMAGE' }],
    effects: [
      { type: 'DROP_SHADOW' },
      { type: 'BACKGROUND_BLUR', boundVariables: { radius: { id: 'v' } } },
    ],
    children: [
      { id: '1:8', type: 'RECTANGLE', fills: [solid(false)] },
      { id: '1:9', type: 'VECTOR', visible: false, fills: [solid(false)] },
    ],
  };
  const frame = {
    id: '1:2',
    type: 'FRAME',
    name: 'Home',
    layoutMode: 'NONE',
    fills: [],
    children: [button, header, card],
  };

  return {
    fileKey: 'FILE',
    root: { name: 'Yuschick' },
    getNodeByIdAsync: async (id) => (id === '1:2' ? frame : null),
  };
}

describe('collectDesign', () => {
  it('collects facts outside system instances, and every instance', async () => {
    const snapshot = await collectDesign({
      figma: buildDocument(),
      nodeIds: ['1:2'],
      patternSection: '^Patterns',
    });

    assert.deepEqual(snapshot.roots, [{ id: '1:2', name: 'Home' }]);
    assert.deepEqual(
      snapshot.nodes.map((node) => node.id),
      ['1:2', '1:5', '1:6', '1:7', '1:8'],
    );
    assert.deepEqual(
      snapshot.instances.map(({ id, kind, layers }) => ({ id, kind, layers })),
      [
        { id: '1:3', kind: 'system', layers: 1 },
        { id: '1:5', kind: 'pattern', layers: 1 },
      ],
    );
    assert.equal(snapshot.instances[0]?.component, 'Button');

    const card = snapshot.nodes.find((node) => node.id === '1:7');
    assert.deepEqual(card?.spacing, [
      { field: 'paddingTop', isBound: true },
      { field: 'itemSpacing', isBound: false },
    ]);
    assert.deepEqual(card?.fills, [{ type: 'SOLID', isBound: true }]);
    assert.equal(card?.isDetached, true);
    assert.equal(card?.isAnnotated, true);
  });

  it('refuses a node that isn’t in the file', async () => {
    await assert.rejects(
      collectDesign({
        figma: buildDocument(),
        nodeIds: ['0:0'],
        patternSection: '^Patterns',
      }),
      /No node 0:0/,
    );
  });
});

describe('summarizeDesign', () => {
  it('scores rules, escape hatches and adoption', async () => {
    const score = summarizeDesign(
      await collectDesign({
        figma: buildDocument(),
        nodeIds: ['1:2'],
        patternSection: '^Patterns',
      }),
    );
    const byId = Object.fromEntries(
      score.conformance.checks.map((check) => [check.id, check]),
    );

    assert.equal(score.medium, 'design');
    assert.equal(byId['design:color']?.total, 3);
    assert.equal(byId['design:color']?.violations, 2);
    assert.deepEqual(byId['design:spacing']?.rules, { itemSpacing: 1 });
    assert.equal(byId['design:radius']?.violations, 1);
    assert.equal(byId['design:type']?.violations, 1);
    assert.equal(byId['design:effects']?.violations, 1);
    assert.equal(score.conformance.applicable, 5);
    assert.equal(score.conformance.passed, 0);

    assert.deepEqual(score.escapeHatches.byKind, { detached: 1, override: 1 });
    assert.equal(score.escapeHatches.annotated, 1);
    assert.deepEqual(
      score.escapeHatches.items.find((item) => item.kind === 'override')
        ?.fields,
      ['fills'],
    );

    // The Button's label is covered; the header title and rectangle aren't
    assert.equal(score.adoption.system, 1);
    assert.equal(score.adoption.raw, 2);
    assert.deepEqual(score.adoption.byComponent, { Button: 1 });
    assert.deepEqual(score.adoption.rawByElement, { TEXT: 1, RECTANGLE: 1 });
  });
});

describe('collectorCode', () => {
  it('runs on its own, as Figma runs it, and returns the summary', async () => {
    const AsyncFunction = Object.getPrototypeOf(
      async () => undefined,
    ).constructor;
    const run = new AsyncFunction('figma', collectorCode({ nodeIds: ['1:2'] }));
    const score = await run(buildDocument());

    assert.equal(score.medium, 'design');
    assert.equal(score.adoption.raw, 2);
    assert.deepEqual(score.file, { key: 'FILE', name: 'Yuschick' });
  });
});
