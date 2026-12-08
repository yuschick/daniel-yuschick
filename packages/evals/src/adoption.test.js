import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

import { Linter } from 'eslint';

import {
  ADOPTION_RULE,
  adoptionPlugin,
  COUNTERPARTS,
  summarizeAdoption,
} from './adoption.js';

/** @param {string} code */
function reportsFor(code) {
  const linter = new Linter();
  return linter
    .verify(
      code,
      [
        {
          files: ['**/*.jsx'],
          languageOptions: {
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
          plugins: { 'dy-evals': adoptionPlugin },
          rules: { [ADOPTION_RULE]: 'warn' },
        },
      ],
      'Page.jsx',
    )
    .map((message) => message.message);
}

describe('the adoption rule', () => {
  it('counts system components, by the name they’re imported as', () => {
    const reports = reportsFor(`
      import { Button as Action, Card } from '@dy/react';
      import { Thing } from './Thing';
      export const Page = () => (
        <Card>
          <Card.Media />
          <Action>Go</Action>
          <Thing />
          <button type="button">Raw</button>
          <a href="/">Home</a>
          <div><span>Not counted</span></div>
        </Card>
      );
    `);
    assert.deepEqual(reports, [
      'system:Card',
      'system:Card',
      'system:Button',
      'raw:button',
      'raw:a',
    ]);
  });

  it('ignores lookalikes from other packages', () => {
    assert.deepEqual(
      reportsFor(`
        import { Button } from 'some-library';
        export const Page = () => <Button />;
      `),
      [],
    );
  });
});

describe('summarizeAdoption', () => {
  it('rates counterparts only, and lists every component used', () => {
    const summary = summarizeAdoption([
      'system:Button',
      'system:Card',
      'system:Heading',
      'raw:a',
    ]);
    assert.equal(summary.system, 2);
    assert.equal(summary.raw, 1);
    assert.equal(summary.rate, 2 / 3);
    assert.deepEqual(summary.byComponent, { Button: 1, Card: 1, Heading: 1 });
    assert.deepEqual(summary.rawByElement, { a: 1 });
  });

  it('has no rate when nothing with a counterpart renders', () => {
    assert.equal(summarizeAdoption(['system:Card']).rate, null);
  });
});

describe('COUNTERPARTS', () => {
  it('names only components @dy/react exports', async () => {
    const entry = await readFile(
      new URL('../../react/src/index.ts', import.meta.url),
      'utf8',
    );
    for (const component of new Set(Object.values(COUNTERPARTS).flat())) {
      assert.match(entry, new RegExp(`\\b${component},`), component);
    }
  });
});
