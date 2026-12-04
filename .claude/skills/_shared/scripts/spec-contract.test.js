import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

import { isSameContract, specContract } from './spec-contract.js';

const SPECS = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../packages/react/specs',
);

const SPEC = `---
component: Chip
factsHash: abc
---

# Chip

## Anatomy

A \`<span>\` that wraps the label. There are no other elements.

## API

| Prop   | Type      | Values            | Default   | Figma  | Source |
| :----- | :-------- | :---------------- | :-------- | :----- | :----- |
| \`size\` | \`string\`  | \`s\` \\| \`m\`  | \`m\`  | Size   | figma  |

## Decisions

| ID  | Decision                                      | Resolves | Source  |
| :-- | :-------------------------------------------- | :------- | :------ |
| D1  | The chip is never interactive, so it has no focus ring. | Focus | A11Y-01 |
`;

describe('spec contract', () => {
  it('ignores table padding and line wrapping', () => {
    const repadded = SPEC.replace(
      '| `size` | `string`  | `s` \\| `m`  | `m`  | Size   | figma  |',
      '| `size` | `string` | `s` \\| `m` | `m` | Size | figma |',
    ).replace('There are no', 'There\nare no');
    assert.ok(isSameContract(SPEC, repadded));
  });

  it('ignores rewording that keeps every term', () => {
    assert.ok(
      isSameContract(
        SPEC,
        SPEC.replace('that wraps the label', 'wrapping its label'),
      ),
    );
    assert.ok(
      isSameContract(
        SPEC,
        SPEC.replace('so it has no focus ring', 'and so it has no focus ring'),
      ),
    );
  });

  for (const [label, from, to] of [
    ['a code span', '`m`  | Size', '`s`  | Size'],
    ['an element', 'A `<span>`', 'A `<div>`'],
    ['an element in prose', 'that wraps', 'that wraps a <strong>'],
    ['a negation', 'never interactive', 'interactive'],
    ['a limiting word', 'wraps the label', 'wraps only the label'],
    ['a rule ID', 'A11Y-01', 'A11Y-02'],
    ['a decision row', '| D1  |', '| D2  |'],
    ['a number', 'the label.', 'the label, 2 lines at most.'],
    ['the front matter', 'factsHash: abc', 'factsHash: def'],
    ['a section heading', '## Anatomy', '## Structure'],
    ['a table header', '| Prop   |', '| Name   |'],
  ]) {
    it(`changes with ${label}`, () => {
      const changed = SPEC.replace(from, to);
      assert.notEqual(changed, SPEC, `the fixture must contain ${from}`);
      assert.ok(!isSameContract(SPEC, changed));
    });
  }

  it('changes when a row is added', () => {
    assert.ok(
      !isSameContract(SPEC, `${SPEC}| D2  | Something new. | Size | figma |\n`),
    );
  });

  it('treats a missing version as different', () => {
    assert.ok(!isSameContract(SPEC, null));
  });

  it('survives every spec on disk being reformatted', () => {
    for (const component of readdirSync(SPECS)) {
      const markdown = readFileSync(
        join(SPECS, component, `${component}.md`),
        'utf8',
      );
      const squeezed = markdown
        .split('\n')
        .map((line) => line.replace(/ {2,}/g, ' '))
        .join('\n');
      assert.equal(specContract(squeezed), specContract(markdown), component);
    }
  });
});
