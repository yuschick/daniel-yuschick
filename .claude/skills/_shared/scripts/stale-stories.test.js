import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  addTestSkip,
  combineFactsResults,
  compareFacts,
} from './stale-stories.js';
import { checkStructure } from './check-component.js';

const STORIES = `import { preview } from '@dy/storybook-config/preview';

const meta = preview.meta({
  title: 'Components/Chip',
  component: Chip,
  args: { children: 'Chip' },
});

export const Conformance = meta.story({
  play: () => checkConformance({ cases }),
});
`;

describe('skipping stale stories after a re-spec', () => {
  it("adds '!test' after the meta's component line, with a TODO", () => {
    const { source, error } = addTestSkip({
      source: STORIES,
      component: 'chip',
    });

    assert.equal(error, null);
    assert.match(
      source,
      /  component: Chip,\n  \/\/ TODO: remove with the rebuild on implement\/chip\.[\s\S]*?\n  tags: \['!test'\],\n  args:/,
    );
  });

  it('leaves a skipped file as it is', () => {
    const once = addTestSkip({ source: STORIES, component: 'chip' }).source;
    assert.equal(addTestSkip({ source: once, component: 'chip' }).source, once);
  });

  it('refuses a meta that already has tags, or no component line', () => {
    assert.match(
      addTestSkip({
        source: STORIES.replace('  args:', "  tags: ['autodocs'],\n  args:"),
        component: 'chip',
      }).error ?? '',
      /already has tags/,
    );
    assert.match(
      addTestSkip({
        source: STORIES.replace('  component: Chip,\n', ''),
        component: 'chip',
      }).error ?? '',
      /No `component:` line/,
    );
  });

  it("is what /implement's component check refuses to ship", () => {
    const { source } = addTestSkip({ source: STORIES, component: 'chip' });
    const errors = checkStructure({
      name: 'Chip',
      files: [],
      indexSource: '',
      specText: '',
      storySource: source,
    }).join('\n');
    assert.match(errors, /still skip tests/);
  });
});

/** A facts file's text, shaped as extract-component.js saves it. */
function factsText({
  hash = '0a1b2c3d',
  description = 'Use for one action.',
  slotDescription = null,
  padding = 'token:dy-spacing-md',
} = {}) {
  return JSON.stringify(
    {
      hash,
      payload: {
        source: { id: '1:2', name: 'Chip', type: 'COMPONENT_SET' },
        description,
        properties: {
          'Content#1:3': {
            type: 'SLOT',
            description: slotDescription,
            preferredValues: [],
          },
          size: {
            type: 'VARIANT',
            defaultValue: 'md',
            variantOptions: ['sm', 'md'],
          },
        },
        axes: ['size'],
        summarized: [
          {
            path: 'root',
            facts: [{ field: 'paddingInline', value: padding }],
          },
        ],
      },
    },
    null,
    2,
  );
}

describe('comparing facts with the approved ones', () => {
  it('finds identical facts unchanged', () => {
    assert.equal(
      compareFacts({ approved: factsText(), current: `${factsText()}\n` }),
      'unchanged',
    );
  });

  it("doesn't skip stories when only the description and its hash changed", () => {
    assert.equal(
      compareFacts({
        approved: factsText(),
        current: factsText({
          hash: '9f8e7d6c',
          description: 'Use for one action. Keep the label short.',
        }),
      }),
      'description',
    );
  });

  it("doesn't skip stories when only a slot property's description changed", () => {
    assert.equal(
      compareFacts({
        approved: factsText(),
        current: factsText({
          hash: '9f8e7d6c',
          slotDescription: 'One NavigationItem per link.',
        }),
      }),
      'description',
    );
  });

  it('skips stories when a style changed, even beside a description change', () => {
    assert.equal(
      compareFacts({
        approved: factsText(),
        current: factsText({
          hash: '9f8e7d6c',
          padding: 'token:dy-spacing-lg',
        }),
      }),
      'changed',
    );
    assert.equal(
      compareFacts({
        approved: factsText(),
        current: factsText({
          hash: '9f8e7d6c',
          description: 'Reworded.',
          padding: 'token:dy-spacing-lg',
        }),
      }),
      'changed',
    );
  });

  it("doesn't skip stories when only a part's description changed", () => {
    const part = compareFacts({
      approved: factsText(),
      current: factsText({ hash: '9f8e7d6c', description: 'One link.' }),
    });
    assert.equal(combineFactsResults(['unchanged', part]), 'description');
  });

  it("skips stories when a part's style changed", () => {
    const part = compareFacts({
      approved: factsText(),
      current: factsText({ hash: '9f8e7d6c', padding: 'raw:12' }),
    });
    assert.equal(combineFactsResults(['description', part]), 'changed');
    assert.equal(combineFactsResults(['unchanged', 'unchanged']), 'unchanged');
  });

  it('counts facts it cannot parse as changed', () => {
    assert.equal(
      compareFacts({ approved: factsText(), current: '{ not json' }),
      'changed',
    );
  });
});
