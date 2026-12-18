import assert from 'node:assert/strict';
import { checkSpecApproval } from './approval.js';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { project } from './project.js';
import { parseSpec } from './spec.js';
import {
  buildLedger,
  buildReviewerPrompt,
  buildStandardsLedger,
} from './review-ledger.js';
import {
  parseCompilerOutput,
  readTypeExpression,
  renderApiCheck,
} from './check-api.js';
import {
  checkDefaults,
  checkInlineStyles,
  checkScope,
  checkStructure,
  checkSuppressions,
  checkTokens,
  checkTokensExist,
  expectedTokens,
} from './check-component.js';
import {
  checkReport,
  findRepeats,
  isFormatOnly,
  parseReport,
  recordReview,
  resolveBareName,
} from './check-review.js';
import {
  findDependents,
  listGates,
  runGates,
  selectGates,
} from './run-gates.js';
import {
  changedFiles,
  findReviewLimit,
  hasPassingReview,
  isReportRecorded,
  nextReport,
  readReviewState,
  resetReviewRounds,
  writeReviewState,
} from './verification.js';

const SPEC = `---
component: Chip
---

## Purpose

A chip. It shows a label.

## Anatomy

A \`<span>\`.

## API

| Prop | Type | Values | Default | Figma | Source |
| :-- | :-- | :-- | :-- | :-- | :-- |
| size | \`Size\` | s, m | m | size | figma |
| isDisabled | \`boolean\` | - | - | - | PROP-05 |
| ...htmlAttributes | attrs | - | - | - | TS-01 |

## Figma tokens

| Layer | Property | When | Token | Source |
| :-- | :-- | :-- | :-- | :-- |
| root | fill | all | \`--dy-color-a\` | figma |
| root | stroke | all | \`none\` | figma |
| root | itemSpacing | all | \`--dy-space-gap\` | figma |

## Additional tokens

| Token | Use | Source |
| :-- | :-- | :-- |
| \`--dy-motion-fast\` | Transitions | D1 |

## Behavior and accessibility

| Requirement | Source |
| :-- | :-- |
| Native span | A11Y-03 |

## Out of scope

| Item | Figma | Source |
| :-- | :-- | :-- |
| \`itemSpacing\`, until icons | - | D1 |

## Decisions

| ID | Decision | Resolves | Source |
| :-- | :-- | :-- | :-- |
| D1 | No icons. | - | Daniel |

## Open questions

None.
`;
const spec = parseSpec(SPEC);

describe('component checks', () => {
  it('leaves out-of-scope rows and "none" out of the expected tokens', () => {
    assert.deepEqual(
      [...expectedTokens(spec)],
      ['--dy-color-a', '--dy-motion-fast'],
    );
  });

  it('fails on a missing token and on an invented one', () => {
    const errors = checkTokens({
      expected: new Set(['--dy-color-a']),
      css: '.a { color: var(--dy-color-b); }',
    });
    assert.equal(errors.length, 2);
  });

  it('requires FS-04 files, a private hook and a Conformance story', () => {
    const errors = checkStructure({
      name: 'Chip',
      files: ['Chip.tsx', 'Chip.test.tsx', 'useChip.ts'],
      indexSource:
        "export { useChip } from './useChip';\nexport * from './Chip';",
      specText: 'internal, not exported from `index.ts`',
      storySource: '',
    });
    const joined = errors.join('\n');
    assert.match(joined, /Chip\.types\.ts is missing/);
    assert.match(joined, /Chip\.test\.tsx must be a Storybook test/);
    assert.match(joined, /useChip\.test\.ts is missing/);
    assert.match(joined, /useChip must not be exported/);
    assert.match(joined, /explicit named exports/);
    assert.match(joined, /Conformance/);
  });

  it("fails while the stories still carry /spec's '!test' skip", () => {
    const check = (storySource) =>
      checkStructure({
        name: 'Chip',
        files: [],
        indexSource: '',
        specText: '',
        storySource,
      }).join('\n');
    const conformance =
      'export const Conformance = {}; checkConformance({ cases });';

    assert.match(
      check(`const meta = { tags: ['!test'] };\n${conformance}`),
      /still skip tests/,
    );
    assert.doesNotMatch(check(conformance), /still skip tests/);
  });

  it("requires a stateful component's public hook and its export (RX-09)", () => {
    const check = ({ files, indexSource }) =>
      checkStructure({
        name: 'Chip',
        files,
        indexSource,
        specText:
          '| store | `UseChipReturn` |\n\n`useChipElement` is internal, not exported from `index.ts`.',
        storySource: '',
      }).join('\n');

    assert.doesNotMatch(
      check({
        files: ['useChip.ts', 'useChip.test.ts'],
        indexSource: "export { useChip } from './useChip';",
      }),
      /RX-09/,
    );
    assert.match(
      check({
        files: ['useChip.ts', 'useChip.test.ts'],
        indexSource: "export { Chip } from './Chip';",
      }),
      /useChip is a stateful component's public hook, so index\.ts must export it/,
    );
    assert.match(
      check({ files: [], indexSource: '' }),
      /stateful component needs its public hook, useChip\.ts/,
    );
  });

  it('holds hook-free logic in get[Name]Props to the same checks (RX-09)', () => {
    const errors = checkStructure({
      name: 'Chip',
      files: ['Chip.tsx', 'getChipProps.ts'],
      indexSource: "export { getChipProps } from './getChipProps';",
      specText: 'internal, not exported from `index.ts`',
      storySource: '',
    });
    const joined = errors.join('\n');
    assert.match(joined, /getChipProps\.test\.ts is missing/);
    assert.match(joined, /getChipProps must not be exported/);
  });

  it('keeps a required token when the out-of-scope prose mentions its property', () => {
    const prose = parseSpec(
      SPEC.replace(
        '| Item | Figma',
        'Nothing should fill this.\n\n| Item | Figma',
      ),
    );
    assert.ok(expectedTokens(prose).has('--dy-color-a'));
  });

  it('leaves out a design-only token that Out of scope names, and keeps the token it prefixes', () => {
    const designOnly = parseSpec(
      SPEC.replace(
        '| root | itemSpacing |',
        '| root | radius | all | `--dy-radius-a` | figma |\n| Focus ring | radius | all | `--dy-radius-a-focus` | figma |\n| root | itemSpacing |',
      ).replace(
        '| `itemSpacing`, until icons | - | D1 |',
        '| `itemSpacing`, until icons | - | D1 |\n| `--dy-radius-a-focus` in code; the outline follows the radius | - | D1 |',
      ),
    );
    const expected = expectedTokens(designOnly);

    assert.ok(expected.has('--dy-radius-a'));
    assert.ok(!expected.has('--dy-radius-a-focus'));
    assert.match(
      checkTokens({
        expected,
        css: '.a { border-radius: var(--dy-radius-a-focus); }',
      }).join('\n'),
      /uses --dy-radius-a-focus, which isn't in the spec/,
    );
  });

  it('keeps a required token that Out of scope names in backticks anywhere but the start of an Item', () => {
    const named = parseSpec(
      SPEC.replace(
        '| Item | Figma',
        'Nothing should replace `--dy-color-a` here.\n\n| Item | Figma',
      ).replace(
        '| `itemSpacing`, until icons | - | D1 |',
        '| `itemSpacing`, until icons | - | D1 |\n| A second fill beside `--dy-color-a` | - | D1 |',
      ),
    );
    assert.ok(expectedTokens(named).has('--dy-color-a'));
  });

  it('keeps a required token when Out of scope mentions it without backticks', () => {
    const prose = parseSpec(
      SPEC.replace(
        '| Item | Figma',
        'Nothing should use --dy-color-a here.\n\n| Item | Figma',
      ),
    );
    assert.ok(expectedTokens(prose).has('--dy-color-a'));
  });

  it('requires every default in the signature', () => {
    assert.deepEqual(
      checkDefaults({ sections: spec.sections, source: "size = 'm'" }),
      [],
    );
    const errors = checkDefaults({ sections: spec.sections, source: 'size' });
    assert.match(errors[0], /RX-03: size/);
  });

  it('reads a boolean default bare and a fallback default from its comment (RX-03)', () => {
    const fallbacks = parseSpec(
      SPEC.replace(
        '| isDisabled | `boolean` | - | - | - | PROP-05 |',
        '| isDisabled | `boolean` | - | false | - | PROP-05 |\n| renderInRef | `React.RefObject<HTMLElement>` | - | `document.body` | - | PROP-07 |',
      ),
    );
    const check = (source) =>
      checkDefaults({ sections: fallbacks.sections, source }).join('\n');
    const comment =
      '// Intentionally `undefined` by default: it falls back to document.body.\n  renderInRef,';

    assert.equal(check(`size = 'm', isDisabled = false,\n  ${comment}`), '');
    assert.match(
      check(`size = 'm', isDisabled = 'false',\n  ${comment}`),
      /RX-03: isDisabled must default to false/,
    );
    assert.match(
      check("size = 'm', isDisabled = false, renderInRef,"),
      /RX-03: renderInRef must default to 'document\.body'.*Intentionally/,
    );
  });

  it('rejects a token that does not exist, even in a story', () => {
    const errors = checkTokensExist({
      sources: { 'Chip.stories.tsx': 'var(--dy-real) var(--dy-invented)' },
      manifestTokens: { 'dy-real': {} },
    });
    assert.deepEqual(errors, [
      "Chip.stories.tsx uses --dy-invented, which doesn't exist.",
    ]);
  });

  it('rejects inline styles and raw colors, with their location', () => {
    const errors = checkInlineStyles({
      sources: {
        'Chip.tsx': "const size = 1;\n<a style={{ color: '#f00' }} />",
        'useChip.ts': "element.style.color = 'oklch(1 0 0)';",
      },
    });
    assert.equal(errors.length, 4);
    assert.match(errors[0], /Chip\.tsx:2 sets an inline style/);
    assert.match(errors[1], /CSS-01: Chip\.tsx:2/);
  });

  it('accepts class names, handlers and comments about style', () => {
    assert.deepEqual(
      checkInlineStyles({
        sources: {
          'Chip.tsx':
            "import styles from './Chip.module.css';\n// A styled chip\n<a className={styles.chip} href='#main' />",
        },
      }),
      [],
    );
  });

  it('requires a suppression to name its rule, reason and a TODO or tracking issue', () => {
    const check = (source) =>
      checkSuppressions({ sources: { 'a.ts': source } });
    assert.deepEqual(
      check('// eslint-disable-next-line some/rule -- Why. Tracked in #12'),
      [],
    );
    assert.deepEqual(
      check(
        '/* stylelint-disable some-rule -- Why.\n   See github.com/a/b/issues/3 */',
      ),
      [],
    );
    assert.deepEqual(check('// @ts-expect-error -- Why. TODO: #402'), []);
    assert.deepEqual(
      check('// eslint-disable-next-line some/rule -- Why. TODO: follow up'),
      [],
    );

    assert.match(check('// eslint-disable-next-line')[0], /name the rule/);
    assert.match(check('// eslint-disable-next-line')[1], /explain/);
    assert.match(check('// @ts-ignore')[0], /@ts-expect-error/);
    assert.match(
      check('// eslint-disable-next-line some/rule -- Why. Follow up later')[0],
      /TODO or a tracking issue/,
    );
  });

  it('only accepts a shared rule a person approved', () => {
    const options = {
      changedFiles: [
        'packages/react/src/types/common.ts',
        'brain/standards/a.md',
      ],
      component: 'chip',
      spec: 'packages/react/specs/chip/chip.md',
      facts: 'packages/react/specs/chip/chip.facts.json',
    };
    const refused = checkScope({ ...options, isApproved: () => false });
    assert.equal(refused.length, 2);
    assert.match(refused[0], /without human approval/);
    assert.deepEqual(checkScope({ ...options, isApproved: () => true }), []);
  });

  it('leaves /pr’s conformance records out of the build’s scope', () => {
    assert.deepEqual(
      checkScope({
        changedFiles: [
          `${project.paths.evalsLog}/2026-12-08T101500Z-implement-chip.json`,
        ],
        component: 'chip',
        spec: 'packages/react/specs/chip/chip.md',
        facts: 'packages/react/specs/chip/chip.facts.json',
        isApproved: () => false,
      }),
      [],
    );
  });

  it('rejects spec edits and files outside the component', () => {
    const options = {
      component: 'chip',
      spec: 'packages/react/specs/chip/chip.md',
      facts: 'packages/react/specs/chip/chip.facts.json',
      isApproved: () => false,
    };
    assert.deepEqual(
      checkScope({
        ...options,
        changedFiles: [
          'packages/react/src/components/Chip/Chip.tsx',
          'packages/react/src/components/index.ts',
          'packages/react/src/index.ts',
        ],
      }),
      [],
    );
    assert.equal(
      checkScope({
        ...options,
        changedFiles: [
          'packages/react/specs/chip/chip.md',
          'apps/portfolio/page.tsx',
        ],
      }).length,
      2,
    );
  });

  it('accepts an approved spec amendment, but never a facts change', () => {
    const options = {
      component: 'chip',
      spec: 'packages/react/specs/chip/chip.md',
      facts: 'packages/react/specs/chip/chip.facts.json',
    };
    const spec = ['packages/react/specs/chip/chip.md'];
    assert.match(
      checkScope({
        ...options,
        changedFiles: spec,
        isApproved: () => false,
      })[0],
      /without Daniel's approval/,
    );
    assert.deepEqual(
      checkScope({ ...options, changedFiles: spec, isApproved: () => true }),
      [],
    );
    assert.match(
      checkScope({
        ...options,
        changedFiles: ['packages/react/specs/chip/chip.facts.json'],
        isApproved: () => true,
      })[0],
      /Figma facts/,
    );
  });
});

describe('spec approval', () => {
  const approved = { local: 'a', approved: 'a' };
  const spec = (text) =>
    `## Purpose\n\n${text}\n\n## Open questions\n\nNone.\n`;

  it('accepts the copy on main, an editorial change, or an amendment approved at the prompt', () => {
    assert.deepEqual(
      checkSpecApproval({
        spec: { local: spec('a'), approved: spec('a') },
        facts: approved,
      }),
      [],
    );
    assert.deepEqual(
      checkSpecApproval({
        spec: {
          local: spec('The `root`  wraps   its label.'),
          approved: spec('The `root` wraps the label.'),
        },
        facts: approved,
      }),
      [],
    );
    assert.deepEqual(
      checkSpecApproval({
        spec: { local: spec('amended'), approved: spec('a') },
        facts: approved,
      }),
      [],
    );
  });

  it('rejects changed facts and a spec not on main', () => {
    const errors = (options) => checkSpecApproval(options).join('\n');
    assert.match(
      errors({
        spec: { local: spec('a'), approved: spec('a') },
        facts: { local: 'b', approved: 'a' },
      }),
      /facts differs/,
    );
    assert.match(
      errors({
        spec: { local: spec('a'), approved: null },
        facts: approved,
      }),
      /isn't on/,
    );
  });
});

describe('API check', () => {
  it('stops at the first comma outside the generics', () => {
    assert.equal(
      readTypeExpression('Omit<A, B>, without className or style'),
      'Omit<A, B>',
    );
    assert.equal(readTypeExpression('Omit<A, B>'), 'Omit<A, B>');
  });

  it('labels a failed assertion by what the spec expected', () => {
    const { source, labels } = renderApiCheck(spec);
    assert.match(source, /typeof Chip/);
    const inventedLine = source
      .split('\n')
      .findIndex((line) => line.includes('Exclude<OwnProps'));
    assert.equal(labels.get(inventedLine + 1), 'Invented prop');
    assert.deepEqual(
      parseCompilerOutput({
        output: `node_modules/.cache/implement/chip/api-check.ts(${inventedLine + 1},14): error TS2322: Type '"isLoading"' is not assignable to type 'never'.\n`,
        labels,
      }),
      [
        `API: Invented prop: Type '"isLoading"' is not assignable to type 'never'.`,
      ],
    );
  });
});

describe('ledger', () => {
  it('numbers every requirement, skipping nothing', () => {
    const ids = buildLedger(spec).map(({ id }) => id);
    assert.deepEqual(ids, [
      'P1',
      'P2',
      'AN1',
      'A1',
      'A2',
      'A3',
      'T1',
      'X1',
      'B1',
      'O1',
      'D1',
    ]);
  });
});

describe('standards rows', () => {
  it('makes every checklist item a row, across every standard', () => {
    const rows = buildStandardsLedger({
      'react.md': '# React\n\n- [ ] Second (RX-01)\n',
      'a11y.md': '- [ ] First (A11Y-01)\nprose\n- [ ] Also first (A11Y-02)\n',
    });
    assert.deepEqual(rows, [
      {
        id: 'STD1',
        section: 'Standards: a11y',
        requirement: 'First (A11Y-01)',
      },
      {
        id: 'STD2',
        section: 'Standards: a11y',
        requirement: 'Also first (A11Y-02)',
      },
      {
        id: 'STD3',
        section: 'Standards: react',
        requirement: 'Second (RX-01)',
      },
    ]);
  });

  it('leaves out items a tool already enforces, unless they cite other rules', () => {
    const rows = buildStandardsLedger({
      'css.md': [
        '- [ ] Enforced (CSS-01, CSS-02)',
        '- [ ] Mixed (CSS-01, CSS-08)',
        '- [ ] Uncited',
      ].join('\n'),
    });
    assert.deepEqual(
      rows.map(({ requirement }) => requirement),
      ['Mixed (CSS-01, CSS-08)', 'Uncited'],
    );
  });

  it('finds every item in the real standards', () => {
    const directory = new URL('../../../../brain/standards/', import.meta.url);
    const standards = Object.fromEntries(
      readdirSync(directory)
        .filter((file) => file.endsWith('.md') && file !== 'README.md')
        .map((file) => [file, readFileSync(new URL(file, directory), 'utf8')]),
    );
    const rows = buildStandardsLedger(standards);
    assert.ok(rows.length >= 50, `Only ${rows.length} rows.`);
    assert.ok(rows.some(({ requirement }) => /A11Y-01/.test(requirement)));
  });
});

describe('reviewer prompt', () => {
  it("holds only paths, so it can't brief the reviewer", () => {
    assert.equal(
      buildReviewerPrompt({
        spec: 'a.md',
        bundle: 'b.md',
        facts: 'c.json',
        screenshots: ['d.png', 'e.png'],
      }),
      'Spec: a.md\nBundle: b.md\nFacts: c.json\nScreenshots: d.png, e.png',
    );
    assert.doesNotMatch(
      buildReviewerPrompt({
        spec: 'a.md',
        bundle: 'b.md',
        facts: 'c.json',
        screenshots: [],
      }),
      /Screenshots/,
    );
  });
});

describe('review report', () => {
  const ledgerIds = ['B1', 'O1'];
  const SOURCES = {
    'a/Chip.tsx': 'one\ntwo\nthree\nfour\n',
    'Chip.tsx': 'export const Chip = 1;\n',
  };
  const readSource = (file) => SOURCES[file] ?? null;
  const report = (rows, verdict = 'PASS', extra = '') =>
    parseReport(
      `REVIEWED: abc\n\n| ID | Verdict | Evidence |\n${rows}\n${extra}\nVERDICT: ${verdict}\n`,
    );
  const check = (parsed, overrides = {}) =>
    checkReport({
      report: parsed,
      ledgerIds,
      hash: 'abc',
      readSource,
      ...overrides,
    });

  it('accepts a complete report with evidence that holds up', () => {
    assert.deepEqual(
      check(
        report(
          '| B1 | PASS | a/Chip.tsx:4 |\n| O1 | PASS | absent: iconStart in Chip.tsx |',
        ),
      ),
      [],
    );
  });

  it('rejects skipped rows, missing evidence and stale code', () => {
    const errors = check(report('| B1 | PASS | looks good |'), { hash: 'new' });
    assert.equal(errors.length, 3);
  });

  it('rejects a citation of a file or line that does not exist', () => {
    const errors = check(
      report(
        '| B1 | PASS | a/Chip.tsx:999 |\n| O1 | PASS | a/Invented.tsx:1 |',
      ),
    );
    assert.match(errors[0], /past the end/);
    assert.match(errors[1], /Invented\.tsx, which doesn't exist/);
  });

  it('rejects a claim that something is absent when it is there', () => {
    const errors = check(
      report(
        '| B1 | PASS | a/Chip.tsx:1 |\n| O1 | PASS | absent: Chip in Chip.tsx |',
      ),
    );
    assert.match(errors[0], /says Chip is absent/);
    assert.match(
      check(
        report(
          '| B1 | PASS | a/Chip.tsx:1 |\n| O1 | PASS | absent: icon in Nope.tsx |',
        ),
      )[0],
      /Nope\.tsx, which doesn't exist/,
    );
  });

  it('only lets a standards row be N/A, and only with a reason', () => {
    const ids = ['STD1', 'B1'];
    assert.deepEqual(
      check(
        report(
          '| STD1 | N/A | n/a: no overlay here |\n| B1 | PASS | a/Chip.tsx:1 |',
        ),
        { ledgerIds: ids },
      ),
      [],
    );
    assert.match(
      check(report('| STD1 | N/A | skip |\n| B1 | PASS | a/Chip.tsx:1 |'), {
        ledgerIds: ids,
      })[0],
      /needs a reason/,
    );
    assert.match(
      check(
        report('| STD1 | PASS | a/Chip.tsx:1 |\n| B1 | N/A | n/a: skip |'),
        { ledgerIds: ids },
      )[0],
      /can't be N\/A/,
    );
  });

  it('rejects a verdict that contradicts its flags', () => {
    const contradiction = report(
      '| B1 | FAIL | a/Chip.tsx:1 |\n| O1 | PASS | a/Chip.tsx:2 |',
    );
    assert.match(check(contradiction)[0], /PASS, but/);
    const unmapped = report(
      '| B1 | PASS | a/Chip.tsx:1 |\n| O1 | PASS | a/Chip.tsx:2 |',
      'PASS',
      '- F1 [FAIL] Unrequested prop at a.tsx:9',
    );
    assert.match(check(unmapped)[0], /PASS, but/);
  });

  it('resolves a bare file name only when one file has it', () => {
    const files = [
      'apps/portfolio/patterns/Section/Section.module.css',
      'apps/portfolio/patterns/SectionHeader/SectionHeader.tsx',
      'apps/portfolio/patterns/Card/index.ts',
      'apps/portfolio/patterns/Section/index.ts',
    ];
    assert.equal(
      resolveBareName({ name: 'Section.module.css', files }),
      'apps/portfolio/patterns/Section/Section.module.css',
    );
    assert.equal(resolveBareName({ name: 'index.ts', files }), null);
    assert.equal(resolveBareName({ name: 'Invented.tsx', files }), null);
    assert.equal(
      resolveBareName({ name: 'Section/Section.module.css', files }),
      null,
    );
  });

  it('asks for the path when a bare file name resolves to nothing', () => {
    const errors = check(
      report('| B1 | PASS | a/Chip.tsx:1 |\n| O1 | PASS | Invented.tsx:1 |'),
    );
    assert.match(errors[0], /names more than one file: cite its path/);
  });

  it('finds rows flagged again in a later round', () => {
    assert.deepEqual(
      findRepeats({
        flagged: ['B1', 'O1'],
        rounds: [
          { file: 'report-1.md', flagged: ['B1'] },
          { file: 'report-2.md', flagged: ['B1', 'O1'] },
        ],
        file: 'report-2.md',
      }),
      ['B1'],
    );
  });
});

describe('review limits', () => {
  const empty = { rounds: [], invalid: [], history: [], resets: 0 };
  const failed = (file) => ({
    state: empty,
    file,
    verdict: 'FAIL',
    hash: 'abc',
    flagged: ['B1'],
  });

  it('counts a report once, however often it is checked', () => {
    const once = recordReview(failed('report-1.md'));
    const twice = recordReview({ ...failed('report-1.md'), state: once });
    assert.equal(twice.rounds.length, 1);
  });

  it('allows two failed rounds and stops at the third', () => {
    let state = empty;
    for (const file of ['report-1.md', 'report-2.md']) {
      state = recordReview({ ...failed(file), state });
      assert.equal(findReviewLimit(state), null);
    }
    state = recordReview({ ...failed('report-3.md'), state });
    assert.match(findReviewLimit(state), /3 review rounds have failed/);
  });

  it('stops after two invalid reports, without using a round', () => {
    let state = recordReview({
      state: empty,
      file: 'report-1.md',
      verdict: 'INVALID',
      hash: 'abc',
    });
    assert.equal(findReviewLimit(state), null);
    assert.equal(state.rounds.length, 0);
    state = recordReview({
      state,
      file: 'report-2.md',
      verdict: 'INVALID',
      hash: 'abc',
    });
    assert.match(findReviewLimit(state), /2 reports were invalid/);
  });

  it('only trusts a pass on the code as it is now', () => {
    const state = recordReview({
      state: empty,
      file: 'report-1.md',
      verdict: 'PASS',
      hash: 'abc',
    });
    assert.equal(hasPassingReview(state, 'abc'), true);
    assert.equal(hasPassingReview(state, 'moved'), false);
    assert.equal(hasPassingReview(empty, 'abc'), false);
  });

  it('resets used rounds into history, and leaves unused ones alone', () => {
    const cache = mkdtempSync(join(tmpdir(), 'rounds-'));
    try {
      assert.equal(resetReviewRounds(cache), false);
      let state = empty;
      for (const file of ['report-1.md', 'report-2.md', 'report-3.md']) {
        state = recordReview({ ...failed(file), state });
      }
      writeReviewState(cache, state);
      assert.equal(resetReviewRounds(cache), true);
      const reset = readReviewState(cache);
      assert.equal(findReviewLimit(reset), null);
      assert.equal(reset.history.length, 3);
      assert.equal(reset.resets, 1);
      assert.equal(resetReviewRounds(cache), false);
    } finally {
      rmSync(cache, { recursive: true, force: true });
    }
  });

  it('keeps invalid and retried reports recorded through a reset, and never reuses a number', () => {
    const cache = mkdtempSync(join(tmpdir(), 'rounds-'));
    try {
      let state = recordReview({
        state: empty,
        file: 'report-1.md',
        verdict: 'RETRIED',
        hash: 'abc',
      });
      state = recordReview({
        state,
        file: 'report-2.md',
        verdict: 'INVALID',
        hash: 'abc',
      });
      writeReviewState(cache, state);
      assert.equal(resetReviewRounds(cache), true);
      const reset = readReviewState(cache);
      for (const file of ['report-1.md', 'report-2.md']) {
        assert.equal(isReportRecorded(reset, file), true, file);
      }
      assert.deepEqual(
        reset.history.map(({ verdict }) => verdict),
        ['INVALID', 'RETRIED'],
      );
      // The reports were deleted by hand, but the next one still gets a new number.
      assert.equal(nextReport(cache), 'report-3.md');
      writeFileSync(join(cache, 'report-5.md'), '');
      assert.equal(nextReport(cache), 'report-6.md');
    } finally {
      rmSync(cache, { recursive: true, force: true });
    }
  });

  it('gives a free rerun only to a report that failed on citation format', () => {
    assert.equal(
      isFormatOnly([
        'DW1 needs evidence: a file:line, or "absent: <term> in <file>".',
        "B2 cites Chip.tsx, which doesn't exist or names more than one file: cite its path.",
      ]),
      true,
    );
    for (const errors of [
      [],
      ['Ledger row B1 has no verdict.'],
      ['The verdict is PASS, but the report has flags.'],
      ["B1 says role is absent from Chip.tsx, but it's there."],
      [
        'B1 needs evidence: a file:line.',
        'The report reviewed x, but the code is y.',
      ],
    ]) {
      assert.equal(isFormatOnly(errors), false, errors.join(' | '));
    }
  });
});

describe('gates', () => {
  it('runs the fast loop by default and leaves the rest to CI', () => {
    const gates = listGates({
      component: 'chip',
      base: 'origin/main',
      folder: 'Chip',
      dependents: ['Tag'],
    });
    assert.deepEqual(
      gates.map(({ name }) => name),
      ['approval', 'component', 'lint', 'types', 'tests', 'stories', 'format'],
    );
    assert.match(gates[2].command, /eslint src\/components\/Chip/);
    assert.doesNotMatch(gates[2].command, /turbo/);
    assert.doesNotMatch(gates[6].command, /format:check/);
    assert.match(gates[3].command, /@dy\/react check-types$/);
    assert.match(gates[5].command, /@dy\/storybook test Chip$/);
  });

  it('runs the repo-wide checks and the dependents with --full', () => {
    const gates = listGates({
      component: 'chip',
      base: 'origin/main',
      folder: 'Chip',
      dependents: ['Tag'],
      isFull: true,
    });
    assert.deepEqual(
      gates.map(({ name }) => name),
      ['approval', 'component', 'lint and types', 'tests', 'stories', 'format'],
    );
    assert.match(gates[0].command, /--approval-only/);
    assert.doesNotMatch(gates[2].command, /\bbuild\b|\btest\b/);
    assert.match(gates[3].command, /@dy\/react test --passWithNoTests Chip$/);
    assert.match(gates[4].command, /@dy\/storybook test Chip Tag$/);
    for (const { command } of gates) {
      assert.doesNotMatch(command, /skills\/\*\/scripts\/\*\.test\.js/);
    }
  });

  it('reruns only the Markdown checks when only Markdown changed since a pass', () => {
    const gates = listGates({ component: 'chip', base: 'origin/main' });
    const { gates: rerun, carried } = selectGates({
      gates,
      changed: ['packages/react/specs/chip/chip.md'],
    });
    assert.deepEqual(
      rerun.map(({ name }) => name),
      ['approval', 'component', 'format'],
    );
    assert.deepEqual(carried, ['lint', 'types', 'tests', 'stories']);
  });

  it('reruns only the approval and scope checks when nothing the hash sees changed', () => {
    const gates = listGates({ component: 'chip', base: 'origin/main' });
    const { gates: rerun, carried } = selectGates({ gates, changed: [] });
    assert.deepEqual(
      rerun.map(({ name }) => name),
      ['approval', 'component'],
    );
    assert.deepEqual(carried, ['lint', 'types', 'tests', 'stories', 'format']);
  });

  it('runs every gate after a code change, or when nothing has passed', () => {
    const gates = listGates({ component: 'chip', base: 'origin/main' });
    for (const changed of [
      null,
      ['packages/react/specs/chip/chip.md', 'packages/react/src/Chip.tsx'],
    ]) {
      const selection = selectGates({ gates, changed });
      assert.equal(selection.gates.length, gates.length);
      assert.deepEqual(selection.carried, []);
    }
  });

  it('lists the files whose content changed, added and deleted ones too', () => {
    assert.deepEqual(
      changedFiles({ a: '1', b: '2', c: '3' }, { a: '1', b: '9', d: '4' }),
      ['b', 'c', 'd'],
    );
  });

  it('finds the component folders that import this one', () => {
    const root = mkdtempSync(join(tmpdir(), 'dependents-'));
    const write = (folder, file, text) => {
      mkdirSync(join(root, folder), { recursive: true });
      writeFileSync(join(root, folder, file), text);
    };
    write('Button', 'Button.tsx', 'export const Button = 1;');
    write(
      'CopyButton',
      'CopyButton.tsx',
      "import { Button } from '../Button';",
    );
    write(
      'Card',
      'Card.stories.tsx',
      "import { Button } from '../Button/Button';",
    );
    write('Badge', 'Badge.tsx', "import { IconButton } from '../IconButton';");
    write('Notes', 'notes.md', "from '../Button'");
    assert.deepEqual(findDependents({ folder: 'Button', roots: [root] }), [
      'Card',
      'CopyButton',
    ]);
  });

  it('runs every gate after a failure and strips terminal colors', () => {
    const ran = [];
    const results = runGates(
      [
        { name: 'one', command: 'a' },
        { name: 'two', command: 'b' },
      ],
      (command) => {
        ran.push(command);
        return {
          status: command === 'a' ? 1 : 0,
          output: '\u001b[31mred\u001b[0m',
        };
      },
    );
    assert.deepEqual(ran, ['a', 'b']);
    assert.deepEqual(
      results.map(({ passed }) => passed),
      [false, true],
    );
    assert.equal(results[0].tail, 'red');
  });
});

describe('parts with their own Figma component', () => {
  const partSpec = parseSpec(
    [
      '---',
      'component: Thing',
      'parts.thing-item: 1:2 abcdef12',
      '---',
      '',
      '## Purpose',
      '',
      'A thing.',
      '',
      '## Anatomy',
      '',
      'A div.',
      '',
      '## Figma tokens',
      '',
      '| Layer | Property | When | Token | Source |',
      '| :-- | :-- | :-- | :-- | :-- |',
      '| root | fill | all | `--dy-color-a` | figma |',
      '',
      '## Parts',
      '',
      '### Thing.Item',
      '',
      '| Prop | Type | Values | Default | Figma | Source |',
      '| :-- | :-- | :-- | :-- | :-- | :-- |',
      '| href | string | - | - | - | D1 |',
      '',
      '### Thing.Other',
      '',
      '| Prop | Type | Values | Default | Figma | Source |',
      '| :-- | :-- | :-- | :-- | :-- | :-- |',
      '| label | string | - | - | - | D1 |',
      '',
      '## Figma tokens: thing-item',
      '',
      '| Layer | Property | When | Token | Source |',
      '| :-- | :-- | :-- | :-- | :-- |',
      '| root | fill | all | `--dy-color-b` | figma |',
      '',
      '## Out of scope',
      '',
      '| Item | Figma | Source |',
      '| :-- | :-- | :-- |',
    ].join('\n'),
  );

  it("adds each part's Figma tokens to the expected tokens", () => {
    assert.deepEqual([...expectedTokens(partSpec)].sort(), [
      '--dy-color-a',
      '--dy-color-b',
    ]);
  });

  it("puts each part's props and token table in the review ledger", () => {
    const ledger = buildLedger(partSpec);
    assert.deepEqual(
      ledger
        .filter((row) => row.section === 'Parts')
        .map((row) => row.requirement),
      [
        '`href`: string; values -; default -',
        '`label`: string; values -; default -',
      ],
    );
    assert.ok(
      ledger.some(
        (row) => row.section === 'Figma tokens: thing-item' && row.id === 'T2',
      ),
    );
  });

  it("holds a part's facts to the approved copy", () => {
    const text = '## Purpose\n\na\n\n## Open questions\n\nNone.\n';
    const approvedCopy = { local: 'a', approved: 'a' };
    assert.deepEqual(
      checkSpecApproval({
        spec: { local: text, approved: text },
        facts: approvedCopy,
        partFacts: [{ name: 'thing-item', local: 'a', approved: 'a' }],
      }),
      [],
    );
    assert.match(
      checkSpecApproval({
        spec: { local: text, approved: text },
        facts: approvedCopy,
        partFacts: [{ name: 'thing-item', local: 'b', approved: 'a' }],
      }).join('\n'),
      /thing-item facts differs/,
    );
    assert.match(
      checkSpecApproval({
        spec: { local: text, approved: text },
        facts: approvedCopy,
        partFacts: [{ name: 'thing-item', local: 'a', approved: null }],
      }).join('\n'),
      /thing-item facts isn't on/,
    );
  });

  it("treats a part's facts as Figma's in the build's scope", () => {
    assert.match(
      checkScope({
        changedFiles: ['packages/react/specs/thing/thing-item.facts.json'],
        component: 'thing',
        spec: 'packages/react/specs/thing/thing.md',
        facts: 'packages/react/specs/thing/thing.facts.json',
        isApproved: () => false,
      }).join('\n'),
      /holds the Figma facts/,
    );
  });
});
