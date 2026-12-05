import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  NO_CHANGES,
  compareTokens,
  describeValue,
  flattenTokens,
  formatSummary,
} from './diff-tokens.js';

const baseFiles = {
  'primitives.json': {
    $description: 'Generated.',
    dy: {
      color: {
        rhubarb: {
          600: {
            $type: 'color',
            $value: {
              colorSpace: 'srgb',
              components: [0.7, 0.1, 0.2],
              hex: '#c2294a',
            },
          },
        },
      },
      spacing: {
        200: {
          $type: 'dimension',
          $value: { value: 16, unit: 'px' },
          $description: 'Old | note',
        },
      },
      radius: { 100: { $type: 'dimension', $value: { value: 8, unit: 'px' } } },
    },
  },
};

const headFiles = {
  'primitives.json': {
    $description: 'Generated.',
    dy: {
      color: {
        rhubarb: {
          600: {
            $type: 'color',
            $value: {
              colorSpace: 'srgb',
              components: [0.73, 0.14, 0.26],
              hex: '#bb2443',
            },
          },
        },
      },
      spacing: {
        200: {
          $type: 'dimension',
          $value: { value: 16, unit: 'px' },
          $description: 'New note',
        },
        300: { $type: 'dimension', $value: { value: 24, unit: 'px' } },
      },
    },
  },
};

describe('describeValue', () => {
  it('summarizes DTCG values on one line', () => {
    assert.equal(
      describeValue({
        value: { colorSpace: 'srgb', components: [1, 1, 1], hex: '#ffffff' },
      }),
      '#ffffff',
    );
    assert.equal(describeValue({ value: { value: 16, unit: 'px' } }), '16px');
    assert.equal(
      describeValue({ value: '{dy.color.rhubarb.600}' }),
      '{dy.color.rhubarb.600}',
    );
    assert.equal(describeValue({ value: [0.4, 0, 0.2, 1] }), '[0.4,0,0.2,1]');
  });

  it('writes a shadow as its parts, in box-shadow order', () => {
    const shadow = {
      color: '{dy.color.shadow}',
      offsetX: { value: 0, unit: 'px' },
      offsetY: { value: 8, unit: 'px' },
      blur: { value: 24, unit: 'px' },
      spread: { value: 0, unit: 'px' },
    };
    assert.equal(
      describeValue({ value: shadow }),
      '0px 8px 24px 0px {dy.color.shadow}',
    );
    assert.equal(
      describeValue({ value: [{ ...shadow, inset: true }, shadow] }),
      'inset 0px 8px 24px 0px {dy.color.shadow}, 0px 8px 24px 0px {dy.color.shadow}',
    );
  });
});

describe('compareTokens', () => {
  const base = flattenTokens({ files: baseFiles });
  const head = flattenTokens({ files: headFiles });

  it('ignores $description and other reserved keys', () => {
    assert.equal(base.size, 3);
  });

  it('reports added, removed and changed tokens', () => {
    assert.deepEqual(compareTokens({ base, head }), {
      added: ['dy.spacing.300'],
      removed: ['dy.radius.100'],
      changed: ['dy.color.rhubarb.600'],
      described: ['dy.spacing.200'],
    });
  });

  it('summarizes changes with before and after values', () => {
    const summary = formatSummary({ base, head });
    assert.match(summary, /1 added, 1 changed, 1 removed\*\*, 1 descriptions/);
    assert.match(summary, /`#c2294a` \| `#bb2443`/);
  });

  it('lists description changes, escaping table pipes', () => {
    const summary = formatSummary({ base, head });
    assert.match(
      summary,
      /\| `dy\.spacing\.200` \| Old \\\| note \| New note \|/,
    );
  });

  it('counts a description-only change as a change', () => {
    const onlyDescribed = flattenTokens({
      files: {
        'primitives.json': {
          dy: {
            spacing: {
              200: {
                $type: 'dimension',
                $value: { value: 16, unit: 'px' },
              },
            },
          },
        },
      },
    });
    const withDescription = flattenTokens({
      files: {
        'primitives.json': {
          dy: {
            spacing: {
              200: {
                $type: 'dimension',
                $value: { value: 16, unit: 'px' },
                $description: 'Added.',
              },
            },
          },
        },
      },
    });
    assert.notEqual(
      formatSummary({ base: onlyDescribed, head: withDescription }),
      NO_CHANGES,
    );
  });

  it('says so when nothing changed', () => {
    assert.equal(formatSummary({ base: head, head }), NO_CHANGES);
  });
});
