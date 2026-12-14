import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fnv1a } from './hash.js';
import { parseSpec } from './spec.js';
import { checkSpec, renderTokenRows } from './check-spec.js';

const payload = {
  properties: {
    'label#1:1': { type: 'TEXT', defaultValue: 'Go' },
    size: { type: 'VARIANT', defaultValue: 'm', variantOptions: ['m', 'l'] },
    state: {
      type: 'VARIANT',
      defaultValue: 'default',
      variantOptions: ['default'],
    },
  },
  axes: ['size', 'state'],
  variantCount: 2,
  coverage: { walked: 2, summarized: 2, hidden: 0, insideHidden: 0 },
  summarized: [
    {
      path: 'root',
      facts: [
        { field: 'fill', value: 'token:dy/color/a' },
        {
          field: 'height',
          dependsOn: ['size'],
          values: { m: 'token:dy/size/m', l: 'token:dy/size/l' },
        },
        { field: 'x', value: 'raw:-4' },
      ],
    },
  ],
  hidden: [],
};
const facts = { hash: fnv1a(JSON.stringify(payload)), payload };
const manifest = {
  tokens: {
    'dy-color-a': {},
    'dy-size-m': {},
    'dy-size-l': {},
    'dy-motion-fast': {},
  },
};
const ruleIds = new Set(['A11Y-05', 'CSS-03']);

function specMarkdown({
  status,
  internal,
  hash = facts.hash,
  apiRows = '| size | Size | m, l | m | size | figma |\n| children | ReactNode | - | - | label | figma |',
  restRow = '| ...htmlAttributes | `SanitizedHTMLAttributes<React.HTMLAttributes<HTMLSpanElement>>` | - | - | - | D1 |',
  tokenRows = '| root | fill | all | `--dy-color-a` | figma |\n| root | height | m | `--dy-size-m` | figma |\n| root | height | l | `--dy-size-l` | figma |',
  additionalRows = '| `--dy-motion-fast` | Hover | D1 |',
  behaviorRows = '| Stays focusable when disabled | A11Y-05 |',
  outRows = '| state as a prop | state | D1 |',
  decisionRows = '| D1 | Offset is a token | root x | Daniel |',
  open = 'None.',
} = {}) {
  return `---
${status ? `status: ${status}\n` : ''}${internal ? `internal: ${internal}\n` : ''}factsHash: ${hash}
---

## Purpose

Text.

## Anatomy

Text.

## API

| Prop | Type | Values | Default | Figma | Source |
| :-- | :-- | :-- | :-- | :-- | :-- |
${apiRows}
${restRow}

## Figma tokens

| Layer | Property | When | Token | Source |
| :-- | :-- | :-- | :-- | :-- |
${tokenRows}

## Additional tokens

| Token | Use | Source |
| :-- | :-- | :-- |
${additionalRows}

## Behavior and accessibility

| Requirement | Source |
| :-- | :-- |
${behaviorRows}

## Out of scope

| Item | Figma | Source |
| :-- | :-- | :-- |
${outRows}

## Decisions

| ID | Decision | Resolves | Source |
| :-- | :-- | :-- | :-- |
${decisionRows}

## Open questions

${open}
`;
}

const run = (options, { isReady = false } = {}) => {
  const markdown = specMarkdown(options);
  return checkSpec({
    spec: parseSpec(markdown),
    facts,
    manifest,
    ruleIds,
    precedents: options?.precedents,
    markdown,
    isReady,
  });
};

describe('renderTokenRows', () => {
  it('lists only tokens, grouped by value', () => {
    assert.deepEqual(renderTokenRows(payload), [
      ['root', 'fill', 'all', '--dy-color-a', 'figma'],
      ['root', 'height', 'm', '--dy-size-m', 'figma'],
      ['root', 'height', 'l', '--dy-size-l', 'figma'],
    ]);
  });
});

describe('parseSpec', () => {
  it('keeps an escaped pipe inside its cell, unescaped', () => {
    const { sections } = parseSpec(
      '## API\n\n| Type | Default |\n| `a \\| b` | a |\n',
    );
    assert.deepEqual(sections.get('API').rows[1], ['a | b', 'a']);
  });
});

describe('checkSpec', () => {
  it('passes a spec where every row has a source', () => {
    assert.deepEqual(run(), []);
  });

  it('requires a ...htmlAttributes row in the API table (TS-01)', () => {
    assert.deepEqual(run({ restRow: '' }), [
      'API: no ...htmlAttributes row. Every component extends its native attributes (TS-01), and /implement checks them against this row.',
    ]);
  });

  it('rejects an invented prop with no source', () => {
    const errors = run({
      apiRows:
        '| size | Size | m, l | m | size | figma |\n| children | ReactNode | - | - | label | figma |\n| isLoud | boolean | - | false | - | |',
    });
    assert.ok(errors.includes('API: "isLoud" has no source.'));
  });

  it('rejects a prop that cites a Figma property that does not exist', () => {
    const errors = run({
      apiRows:
        '| size | Size | m, l | m | size | figma |\n| children | ReactNode | - | - | label | figma |\n| tone | Tone | a | a | tone | figma |',
    });
    assert.match(errors.join(), /cites Figma property "tone"/);
  });

  it('rejects a source that names a rule that does not exist', () => {
    const errors = run({ behaviorRows: '| Made up | A11Y-99 |' });
    assert.match(errors.join(), /unknown rule A11Y-99/);
  });

  it('rejects a source that names a decision that does not exist', () => {
    const errors = run({ behaviorRows: '| Made up | D9 |' });
    assert.match(errors.join(), /unknown decision D9/);
  });

  it("accepts another component's decision as a precedent, if it exists", () => {
    const precedents = new Map([['button', new Set(['D12'])]]);
    assert.ok(
      !run({ behaviorRows: '| Follows Button | button/D12 |', precedents })
        .join()
        .includes('precedent'),
    );
    assert.match(
      run({ behaviorRows: '| Made up | button/D99 |', precedents }).join(),
      /unknown precedent button\/D99/,
    );
    assert.match(
      run({ behaviorRows: '| Made up | card/D1 |', precedents }).join(),
      /unknown precedent card\/D1/,
    );
  });

  it('only accepts Daniel as a source in the decisions table', () => {
    const errors = run({ behaviorRows: '| Made up | Daniel |' });
    assert.match(errors.join(), /invalid source "Daniel"/);
  });

  it('rejects values and defaults that differ from Figma', () => {
    const errors = run({
      apiRows:
        '| size | Size | s, m, l | l | size | figma |\n| children | ReactNode | - | - | label | figma |',
    });
    assert.match(errors.join(), /don't match Figma/);
    assert.match(errors.join(), /default l doesn't match/);
  });

  it('rejects a Figma property nobody accounted for', () => {
    const errors = run({ outRows: '| Other | - | D1 |' });
    assert.match(errors.join(), /"state" is in neither/);
  });

  it('rejects a dropped or invented token row', () => {
    const errors = run({
      tokenRows:
        '| root | fill | all | `--dy-color-a` | figma |\n| root | height | m | `--dy-size-l` | figma |',
    });
    assert.match(errors.join(), /missing "root \| height \| m/);
    assert.match(
      errors.join(),
      /"root \| height \| m \| --dy-size-l \| figma" isn't in the facts/,
    );
  });

  it('requires an Out of scope row starting with a token Figma marks Figma only', () => {
    const figmaOnly = {
      tokens: {
        ...manifest.tokens,
        'dy-size-l': {
          description: 'Large. Figma only: the outline follows the radius.',
        },
      },
    };
    const check = (outRows) => {
      const markdown = specMarkdown({ outRows });
      return checkSpec({
        spec: parseSpec(markdown),
        facts,
        manifest: figmaOnly,
        ruleIds,
        markdown,
      }).join('\n');
    };

    assert.match(
      check('| state as a prop | state | D1 |'),
      /--dy-size-l is Figma only.*Add this row: \| `--dy-size-l` in code; the outline follows the radius \| - \| figma \|/,
    );
    assert.match(
      check(
        '| state as a prop | state | D1 |\n| Anything beside `--dy-size-l` | - | D1 |',
      ),
      /--dy-size-l is Figma only/,
    );
    assert.doesNotMatch(
      check(
        '| state as a prop | state | D1 |\n| `--dy-size-l` in code; the outline follows the radius | - | figma |',
      ),
      /Figma only/,
    );
  });

  it('rejects a token that does not exist anywhere in the spec', () => {
    const errors = run({ additionalRows: '| `--dy-fake` | Hover | D1 |' });
    assert.ok(errors.includes("Token --dy-fake doesn't exist in @dy/tokens."));
  });

  it('rejects an additional token that claims Figma as its source', () => {
    const errors = run({
      additionalRows: '| `--dy-motion-fast` | Hover | figma |',
    });
    assert.match(errors.join(), /can't cite figma/);
  });

  it('rejects a raw Figma value with no decision', () => {
    const errors = run({
      decisionRows: '| D1 | Something else | - | Daniel |',
    });
    assert.match(errors.join(), /No decision resolves the fact: root x/);
  });

  it('requires a decision for a sparse variant grid', () => {
    const sparsePayload = { ...payload, variantCount: 1 };
    const sparseFacts = {
      hash: fnv1a(JSON.stringify(sparsePayload)),
      payload: sparsePayload,
    };
    const check = (decisionRows) => {
      const markdown = specMarkdown({ decisionRows, hash: sparseFacts.hash });
      return checkSpec({
        spec: parseSpec(markdown),
        facts: sparseFacts,
        manifest,
        ruleIds,
        markdown,
      });
    };

    assert.match(
      check('| D1 | Offset is a token | root x | Daniel |').join(),
      /No decision resolves the fact: Variant grid/,
    );
    assert.deepEqual(
      check(
        '| D1 | Offset is a token, grid is sparse | root x, Variant grid | Daniel |',
      ),
      [],
    );
  });

  it('requires a decision for an illustration', () => {
    const artPayload = {
      ...payload,
      summarized: [
        ...payload.summarized,
        {
          path: 'root/1:art',
          name: 'art',
          illustration: { shapes: 3 },
          facts: [{ field: 'fill', value: 'none' }],
        },
      ],
    };
    const artFacts = {
      hash: fnv1a(JSON.stringify(artPayload)),
      payload: artPayload,
    };
    const check = (decisionRows) => {
      const markdown = specMarkdown({
        decisionRows,
        hash: artFacts.hash,
        tokenRows:
          '| root | fill | all | `--dy-color-a` | figma |\n| root | height | m | `--dy-size-m` | figma |\n| root | height | l | `--dy-size-l` | figma |\n| art | fill | all | `none` | figma |',
      });
      return checkSpec({
        spec: parseSpec(markdown),
        facts: artFacts,
        manifest,
        ruleIds,
        markdown,
      });
    };

    assert.match(
      check('| D1 | Offset is a token | root x | Daniel |').join(),
      /No decision resolves the fact: Illustration root\/1:art/,
    );
    assert.deepEqual(
      check(
        '| D1 | Offset is a token; the art ships as an SVG asset | root x, root/1:art illustration | Daniel |',
      ),
      [],
    );
  });

  it('rejects stale facts', () => {
    assert.match(run({ hash: 'deadbeef' }).join(), /factsHash deadbeef/);
  });

  it('allows open questions while drafting but not once ready', () => {
    assert.deepEqual(run({ open: '- What about x?' }), []);
    assert.match(
      run({ open: '- What about x?' }, { isReady: true }).join(),
      /ready for review/,
    );
    assert.deepEqual(run({}, { isReady: true }), []);
  });

  it('rejects a status field, because approval is being on main', () => {
    for (const status of ['draft', 'approved']) {
      assert.match(run({ status }).join(), /Remove status/);
    }
  });
});

describe('checkSpec with an internal component', () => {
  it('accepts only true, so a typo can’t build it as public', () => {
    assert.deepEqual(run({ internal: 'true' }), []);
    for (const internal of ['yes', 'True', 'false']) {
      assert.match(run({ internal }).join(), /write `internal: true`/);
    }
  });
});

describe('checkSpec with parts', () => {
  const partPayload = {
    properties: {
      current: {
        type: 'VARIANT',
        defaultValue: 'false',
        variantOptions: ['false', 'true'],
      },
    },
    axes: ['current'],
    variantCount: 2,
    coverage: { walked: 2, summarized: 2, hidden: 0, insideHidden: 0 },
    summarized: [
      {
        path: 'root',
        facts: [
          {
            field: 'fill',
            dependsOn: ['current'],
            values: { false: 'token:dy/size/m', true: 'token:dy/size/l' },
          },
        ],
      },
    ],
    hidden: [],
  };
  const partFacts = {
    hash: fnv1a(JSON.stringify(partPayload)),
    payload: partPayload,
  };
  const partTable =
    '| Layer | Property | When | Token | Source |\n| :-- | :-- | :-- | :-- | :-- |\n| root | fill | false | `--dy-size-m` | figma |\n| root | fill | true | `--dy-size-l` | figma |';

  const runWithPart = ({
    frontMatter = `parts.item: 1:2 ${partFacts.hash}`,
    tokens = partTable,
    partsSection = '## Parts\n\n### Thing.Item\n\n| Prop | Type | Values | Default | Figma | Source |\n| :-- | :-- | :-- | :-- | :-- | :-- |\n| isCurrent | boolean | - | - | current | D1 |',
    facts: partEntry = partFacts,
  } = {}) => {
    const markdown = specMarkdown()
      .replace('factsHash:', `${frontMatter}\nfactsHash:`)
      .replace(
        '## Additional tokens',
        `${partsSection}\n\n## Figma tokens: item\n\n${tokens}\n\n## Additional tokens`,
      );
    return checkSpec({
      spec: parseSpec(markdown),
      facts,
      manifest,
      ruleIds,
      markdown,
      partFacts: new Map([['item', partEntry]]),
    });
  };

  it('passes a part whose token table matches its own facts', () => {
    assert.deepEqual(runWithPart(), []);
  });

  it('requires the facts of every listed part', () => {
    assert.deepEqual(runWithPart({ facts: null }), [
      'Part item: no facts. Save its extraction as item.facts.json beside the spec.',
    ]);
  });

  it('rejects a part whose facts changed since the spec', () => {
    assert.ok(
      runWithPart({ frontMatter: 'parts.item: 1:2 00000000' }).includes(
        `Part item: facts hash 00000000 doesn't match the facts (${partFacts.hash}). Re-run the spec from current facts.`,
      ),
    );
  });

  it("holds a part's token table to its facts, not the root's", () => {
    const errors = runWithPart({
      tokens:
        '| Layer | Property | When | Token | Source |\n| :-- | :-- | :-- | :-- | :-- |\n| root | fill | all | `--dy-color-a` | figma |',
    });
    assert.ok(
      errors.includes(
        'Figma tokens: item: missing "root | fill | false | --dy-size-m | figma".',
      ),
    );
    assert.ok(
      errors.includes(
        'Figma tokens: item: "root | fill | all | --dy-color-a | figma" isn\'t in the facts.',
      ),
    );
  });

  it("requires every part's Figma property under Parts or Out of scope", () => {
    const errors = runWithPart({
      partsSection:
        '## Parts\n\n| Prop | Type | Values | Default | Figma | Source |\n| :-- | :-- | :-- | :-- | :-- | :-- |\n| href | string | - | - | - | D1 |',
    });
    assert.deepEqual(errors, [
      'Part item: Figma property "current" is in neither Parts nor Out of scope.',
    ]);
  });

  it('requires a Parts section and rejects a token section with no part', () => {
    const errors = runWithPart({
      frontMatter: 'component: Thing',
      partsSection: '',
    });
    assert.deepEqual(errors, [
      'Figma tokens: item: no matching parts.<name> in the front matter.',
    ]);
  });
});
