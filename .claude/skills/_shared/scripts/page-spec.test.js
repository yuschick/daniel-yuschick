import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { checkSpecApproval } from './approval.js';
import { checkPage } from './check-page.js';
import { buildRetryNote, checkEvidence } from './check-review.js';
import {
  buildPageLedger,
  checkPageSpec,
  pageDecisions,
  pagePatterns,
} from './page-spec.js';
import { project } from './project.js';
import { buildReviewerPrompt, nextRound } from './review-ledger.js';
import { parseSpec } from './spec.js';
import { classifyPath } from './verification.js';
import { checkEditedPageFile } from '../../implement/scripts/implement-hooks.js';

const APP = project.pages.app;
const SPEC = `---
page: About
route: /about
figmaNodes:
  desktop: 10:1
  mobile: 10:2
---

# About

## Decisions

- **D1 · One source.** Content comes from \`content/about.ts\`.
  - Its types live beside each pattern.
- **D2 · Headings.** One \`h1\`, then \`h2\`s.

## Patterns

Each pattern is a folder in \`patterns/\`.

### Bio

The introduction, with the headshot.

### Timeline

- **Element:** a \`<ol role="list">\`.

## Token gaps

1. **Rule length.** A raw \`rem\`.

## Done when

- axe reports no violations.
- The gates pass.
`;

describe('page specs', () => {
  it('reads nested front matter, keeping the flat keys as they were', () => {
    const { meta } = parseSpec(SPEC);
    assert.equal(meta.page, 'About');
    assert.equal(meta.route, '/about');
    assert.equal(meta['figmaNodes.desktop'], '10:1');
    assert.equal(meta['figmaNodes.mobile'], '10:2');
    assert.equal(meta.desktop, undefined);
    assert.deepEqual(parseSpec('---\nname: Chip\nfactsHash: abc\n---\n').meta, {
      name: 'Chip',
      factsHash: 'abc',
    });
  });

  it('accepts a spec with its route, frames, decisions, patterns and checks', () => {
    assert.deepEqual(checkPageSpec(SPEC), []);
  });

  it('names what a page spec is missing', () => {
    const errors = checkPageSpec(
      SPEC.replace('route: /about\n', '')
        .replace('  mobile: 10:2\n', '')
        .replace('## Done when', '## Later'),
    );
    assert.equal(errors.length, 3);
    assert.match(errors[0], /`route`/);
    assert.match(errors[1], /figmaNodes\.mobile/);
    assert.match(errors[2], /Done when/);
    assert.match(
      checkPageSpec(`${SPEC}\n## Open questions\n\n- Which photo?\n`).join(),
      /open questions/,
    );
  });

  it('keeps a decision and a pattern whole, nested lines included', () => {
    const { sections } = parseSpec(SPEC);
    assert.deepEqual(
      pageDecisions(sections.get('Decisions')).map(({ id }) => id),
      ['D1', 'D2'],
    );
    assert.match(
      pageDecisions(sections.get('Decisions'))[0].text,
      /about\.ts`\. - Its types live beside each pattern\.$/,
    );
    assert.deepEqual(
      pagePatterns(sections.get('Patterns')).map(({ name }) => name),
      ['Bio', 'Timeline'],
    );
  });

  it('numbers every requirement, with a visual row per width', () => {
    const ledger = buildPageLedger(parseSpec(SPEC));
    assert.deepEqual(
      ledger.map(({ id }) => id),
      ['D1', 'D2', 'PT1', 'PT2', 'TG1', 'DW1', 'DW2', 'V1', 'V2'],
    );
    assert.match(ledger.at(-2)?.requirement ?? '', /^At 1440, .*desktop/);
    assert.match(ledger.at(-1)?.requirement ?? '', /^At 390, .*mobile/);
    assert.doesNotMatch(ledger.at(-1)?.requirement ?? '', /Accepted/);
    const accepted = buildPageLedger(
      parseSpec(
        `${SPEC}\n## Accepted differences\n\n- The ticket's divider.\n`,
      ),
    );
    assert.match(accepted.at(-1)?.requirement ?? '', /Accepted differences/);
  });

  it('approves a page spec on its own, since it has no facts', () => {
    assert.deepEqual(
      checkSpecApproval({
        spec: { local: SPEC, approved: SPEC },
        facts: null,
      }),
      [],
    );
    assert.deepEqual(
      checkSpecApproval({
        spec: { local: SPEC, approved: null },
        facts: null,
      }),
      [
        `The spec isn't on origin/${project.defaultBranch}, so it isn't approved.`,
      ],
    );
  });
});

describe('what a page build may touch', () => {
  for (const [path, expected] of [
    [`${APP}/patterns/Bio/Bio.tsx`, 'allow'],
    [`${APP}/app/about/page.tsx`, 'allow'],
    [`${APP}/content/about.ts`, 'allow'],
    [`${APP}/assets/headshot.jpg`, 'allow'],
    [`${APP}/specs/about.md`, 'ask'],
    [`${APP}/specs/home-shell.md`, 'ask'],
    [`${APP}/next.config.js`, 'ask'],
    [`${APP}/eslint.config.js`, 'ask'],
    ['brain/standards/css.md', 'ask'],
    [`${APP}/package.json`, 'deny'],
    [`${APP}/specs/notes.txt`, 'deny'],
    ['packages/react/src/components/Card/Card.tsx', 'deny'],
    ['packages/react/src/index.ts', 'deny'],
    ['pnpm-lock.yaml', 'deny'],
    ['node_modules/.cache/skills/implement/about/body.md', 'allow'],
  ]) {
    it(`${expected}s ${path}`, () => {
      assert.equal(classifyPath(path, 'about', 'page'), expected);
    });
  }
});

describe('page checks', () => {
  const manifestTokens = { 'dy-space-m': {} };
  const sources = {
    [`${APP}/patterns/Bio/Bio.tsx`]:
      "export const Bio = () => <p style={{ '--ratio': 2 }} />;\n",
    [`${APP}/patterns/Bio/Bio.module.css`]:
      '.bio { padding: var(--dy-space-m); }\n',
  };
  const run = (overrides = {}) =>
    checkPage({
      page: 'about',
      changedFiles: Object.keys(sources),
      read: (file) => sources[file] ?? null,
      specText: SPEC,
      manifestTokens,
      isApproved: () => false,
      ...overrides,
    });

  it('passes in-scope code that sets custom properties inline', () => {
    assert.deepEqual(run(), []);
  });

  it('rejects invented tokens, raw colors, bare suppressions and stray files', () => {
    const errors = run({
      changedFiles: [
        ...Object.keys(sources),
        `${APP}/package.json`,
        `${APP}/next.config.js`,
      ],
      read: (file) =>
        ({
          ...sources,
          [`${APP}/patterns/Bio/Bio.tsx`]:
            "// eslint-disable-next-line\nconst color = '#fff';\n",
          [`${APP}/patterns/Bio/Bio.module.css`]:
            '.bio { padding: var(--dy-space-invented); }\n',
        })[file] ?? null,
    });
    assert.ok(errors.some((error) => /package\.json is outside/.test(error)));
    assert.ok(
      errors.some((error) => /next\.config\.js is .*app setting/.test(error)),
    );
    assert.ok(errors.some((error) => /--dy-space-invented/.test(error)));
    assert.ok(errors.some((error) => /CSS-01: .*Bio\.tsx:2/.test(error)));
    assert.ok(errors.some((error) => /doesn't name the rule/.test(error)));
  });

  it('accepts an app setting the approver approved', () => {
    assert.deepEqual(
      run({
        changedFiles: [`${APP}/next.config.js`],
        isApproved: () => true,
      }),
      [],
    );
  });

  it('checks an edited page file straight away', () => {
    const file = `${APP}/patterns/Bio/Bio.tsx`;
    assert.deepEqual(
      checkEditedPageFile({
        file,
        source: "<p style={{ '--ratio': 2 }} />",
        manifestTokens,
      }),
      [],
    );
    assert.equal(
      checkEditedPageFile({
        file,
        source: "const color = 'oklch(1 0 0)';\n// @ts-ignore\n",
        manifestTokens,
      }).length,
      2,
    );
  });
});

describe('page review', () => {
  const tiles = new Set(['page-1440-1.png', 'figma-1440-1.png']);
  const check = (evidence, verdict = 'PASS') =>
    checkEvidence({
      id: 'V1',
      row: { verdict, evidence },
      readSource: (file) => (file === 'Bio.tsx' ? 'one\ntwo\n' : null),
      hasTile: (tile) => tiles.has(tile),
    });

  it('takes the tiles it compared as a visual row’s evidence', () => {
    assert.deepEqual(check('page-1440-1.png and figma-1440-1.png match'), []);
    assert.deepEqual(
      check('page-1440-1.png vs figma-1440-1.png: gap; Bio.tsx:2', 'QUESTION'),
      [],
    );
  });

  it('takes tiles as a Done when row’s evidence, checked the same way', () => {
    const checkDoneWhen = (evidence) =>
      checkEvidence({
        id: 'DW1',
        row: { verdict: 'PASS', evidence },
        readSource: (file) => (file === 'Bio.tsx' ? 'one\ntwo\n' : null),
        hasTile: (tile) => tiles.has(tile),
      });

    assert.deepEqual(checkDoneWhen('page-1440-1.png vs figma-1440-1.png'), []);
    assert.deepEqual(checkDoneWhen('Bio.tsx:2'), []);
    assert.match(checkDoneWhen('page-1440-9.png').join(), /wasn't captured/);
    assert.match(checkDoneWhen('page-1440-1.png; Bio.tsx:40').join(), /past/);
    assert.match(checkDoneWhen('Looks right.').join(), /a file:line/);
  });

  it('rejects a visual row without tiles, with an uncaptured one, or a bad line', () => {
    assert.match(check('Looks right.').join(), /needs evidence: the tiles/);
    assert.match(check('page-1440-9.png matches').join(), /wasn't captured/);
    assert.match(
      check('page-1440-1.png; Bio.tsx:40', 'FAIL').join(),
      /past the end/,
    );
  });

  it('tells the reviewer its round, and leaves out facts a page lacks', () => {
    assert.equal(
      buildReviewerPrompt({
        spec: `${APP}/specs/about.md`,
        bundle: 'bundle.md',
        screenshots: ['page-1440-1.png'],
        round: 3,
      }),
      `Spec: ${APP}/specs/about.md\nBundle: bundle.md\nScreenshots: page-1440-1.png\nRound: 3 of 3`,
    );
    assert.equal(nextRound({ rounds: [] }), 1);
    assert.equal(
      nextRound({
        rounds: [{ verdict: 'FAIL' }, { verdict: 'FAIL' }, { verdict: 'PASS' }],
      }),
      3,
    );
  });
});

describe('citing a route', () => {
  /** @param {string} evidence */
  const citedBy = (evidence) => {
    /** @type {string[]} */
    const files = [];
    const errors = checkEvidence({
      id: 'D2',
      row: { verdict: 'PASS', evidence },
      readSource: (file) => {
        files.push(file);
        return 'one line';
      },
    });
    return { errors, files };
  };

  for (const file of [
    'apps/portfolio/app/writing/[slug]/page.tsx',
    'apps/portfolio/app/md/[...slug]/route.ts',
    'app/[[...slug]]/page.tsx',
    'apps/portfolio/app/writing/(hub)/page/[page]/page.tsx',
    '/repo/app/[slug]/page.tsx',
    './app/page.tsx',
    'page.tsx',
  ]) {
    it(`reads ${file} whole`, () => {
      assert.deepEqual(citedBy(`${file}:1`), { errors: [], files: [file] });
    });
  }

  it('leaves out brackets around the citation itself', () => {
    const { files } = citedBy('(app/page.tsx:1) and [app/b.ts:1](app/b.ts)');
    assert.deepEqual(files, ['app/page.tsx', 'app/b.ts']);
  });

  it('still rejects a line or a file that isn’t there', () => {
    assert.equal(citedBy('app/[slug]/page.tsx:2').errors.length, 1);
    const errors = checkEvidence({
      id: 'D2',
      row: { verdict: 'PASS', evidence: 'app/[slug]/page.tsx:1' },
      readSource: () => null,
    });
    assert.deepEqual(errors, [
      "D2 cites app/[slug]/page.tsx, which doesn't exist.",
    ]);
  });

  it('tells a retry only how the evidence was cited', () => {
    assert.match(buildRetryNote(['D2 cites x.ts.']), /\n- D2 cites x\.ts\.\n$/);
  });
});
