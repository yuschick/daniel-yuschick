import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findReviewedSpec } from './record-review.js';

const user = (content) =>
  JSON.stringify({ type: 'user', message: { role: 'user', content } });

describe('record-review', () => {
  it('finds the component or page spec named in the reviewer’s task', () => {
    assert.equal(
      findReviewedSpec(
        [
          'not json',
          user(
            'Spec: packages/react/specs/chip/chip.md\nBundle: node_modules/.cache/spec/chip/review-bundle.md',
          ),
        ].join('\n'),
      ),
      'chip',
    );
    assert.equal(
      findReviewedSpec(
        user([{ type: 'text', text: 'Review apps/portfolio/specs/about.md' }]),
      ),
      'about',
    );
  });

  it('finds nothing in a task that names no spec', () => {
    assert.equal(findReviewedSpec(user('Review the button.')), null);
  });
});
