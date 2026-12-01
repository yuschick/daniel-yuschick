import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { addTestSkip } from './stale-stories.js';
import { checkStructure } from './check-component.js';

const STORIES = `import type { Meta } from '@storybook/react-vite';

const meta: Meta<typeof Chip> = {
  title: 'Components/Chip',
  component: Chip,
  args: { children: 'Chip' },
};

export default meta;
export const Conformance = { play: () => checkConformance({ cases }) };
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
