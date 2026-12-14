import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { originalBody, parseArticle } from './article.js';
import { describeUpdate } from './describe-update.js';
import { parseReport } from './ledger.js';
import { checkUpdate } from './update.js';

const paragraph = (text) => ({
  kind: 'paragraph',
  text: [{ kind: 'text', text }],
});
const SOURCE = 'https://www.w3.org/TR/css-color-5/';

const before = {
  body: [
    paragraph('An introduction.'),
    paragraph('Use old-name().'),
    {
      kind: 'paragraph',
      text: [{ href: 'https://a.example/#old', kind: 'link', label: 'Spec' }],
    },
  ],
  date: '2022-05-26',
  keyPoints: ['Use old-name().', 'Check the contrast.'],
  slug: 'an-article',
  summary: 'About colors.',
  tags: ['css'],
  title: 'An article',
};
const claims = [
  { id: 'C1', block: 1, kind: 'api', quote: 'Use old-name()' },
  { id: 'C2', block: 2, kind: 'link', quote: 'Spec' },
  { id: 'C3', block: 'keyPoints', kind: 'api', quote: 'Use old-name().' },
];
const makeFindings = () => [
  {
    id: 'F1',
    change: 'It takes a <color>, and @supports finds it.',
    changedOn: '2026-04',
    changeIds: ['renamed'],
    claims: ['C1', 'C3'],
    review: { reason: 'The source says so.', verdict: 'upheld' },
    significance: 'significant',
    sources: [{ quote: 'new-name()', url: SOURCE }],
  },
  {
    id: 'F2',
    change: 'The section moved.',
    changedOn: null,
    changeIds: ['link'],
    claims: ['C2'],
    review: { reason: 'It did.', verdict: 'upheld' },
    significance: 'minor',
    sources: [{ quote: 'moved', url: SOURCE }],
  },
];
const makeAfter = () => {
  const after = structuredClone(before);
  after.body[2].text[0].href = 'https://a.example/#new';
  after.body.splice(1, 0, { changeId: 'renamed', kind: 'note' });
  after.keyPoints[0] = 'Use new-name().';
  const sources = [{ href: SOURCE, label: 'CSS Color 5' }];
  after.updates = [
    {
      changes: [
        {
          id: 'renamed',
          replaced: { from: 'Use old-name().', to: 'Use new-name().' },
          sources,
          text: [[{ kind: 'text', text: 'The function is new-name().' }]],
          title: 'The function was renamed',
        },
        {
          id: 'link',
          replaced: {
            from: 'https://a.example/#old',
            to: 'https://a.example/#new',
          },
          sources,
          text: [[{ kind: 'text', text: 'The section moved.' }]],
          title: 'The section moved',
        },
      ],
      date: '2026-12-14',
      isSignificant: true,
      summary: 'The function was renamed.',
    },
  ];
  return after;
};
const check = (alter = () => {}) => {
  const options = {
    after: makeAfter(),
    before: structuredClone(before),
    claims,
    findings: makeFindings(),
    today: '2026-12-14',
  };
  alter(options);
  return checkUpdate(options);
};

describe('checkUpdate', () => {
  it('passes an update beside the original', () => {
    assert.deepEqual(check(), []);
  });

  for (const [defect, alter, expected] of [
    [
      'a changed word of the original',
      ({ after }) => {
        after.body[2].text[0].text = 'Use new-name().';
      },
      /Block 1: the original text changed/,
    ],
    [
      'a changed link label',
      ({ after }) => {
        after.body[3].text[0].label = 'New spec';
      },
      /Block 2: the original text changed/,
    ],
    ['a removed block', ({ after }) => after.body.pop(), /had 3 blocks/],
    [
      'a changed title',
      ({ after }) => {
        after.title = 'Another';
      },
      /title changed/,
    ],
    [
      'a removed key point',
      ({ after }) => after.keyPoints.pop(),
      /number of points/,
    ],
    [
      'a replacement that isn’t logged',
      ({ after }) => {
        after.summary = 'About color.';
      },
      /not logged: “About colors/,
    ],
    [
      'a replacement that didn’t happen',
      ({ after }) => {
        after.keyPoints[0] = 'Use old-name().';
      },
      /Logged, but not replaced/,
    ],
    [
      'a TL;DR point left out of date',
      ({ after }) => {
        after.keyPoints[0] = 'Use old-name().';
        delete after.updates[0].changes[0].replaced;
      },
      /Still out of date: “Use old-name/,
    ],
    [
      'a note after its passage',
      ({ after }) => {
        const [note] = after.body.splice(1, 1);
        after.body.push(note);
      },
      /F1: no note comes before block 1/,
    ],
    [
      'two notes on one passage',
      ({ after }) =>
        after.body.splice(1, 0, { changeId: 'link', kind: 'note' }),
      /Block 1 has two notes/,
    ],
    [
      'a source the finding doesn’t cite',
      ({ after }) => {
        after.updates[0].changes[0].sources = [
          { href: 'https://blog.example/', label: 'A blog' },
        ];
      },
      /isn’t its finding’s source/,
    ],
    [
      'a change with no source',
      ({ after }) => {
        after.updates[0].changes[0].sources = [];
      },
      /has no source/,
    ],
    [
      'an opinion in the first person',
      ({ after }) => {
        after.updates[0].changes[0].text[0][0].text = 'I prefer new-name().';
      },
      /first person/,
    ],
    [
      'the wrong significance',
      ({ after }) => {
        after.updates[0].isSignificant = false;
      },
      /isSignificant/,
    ],
    [
      'a future date',
      ({ after }) => {
        after.updates[0].date = '2027-01-01';
      },
      /date, 2027-01-01/,
    ],
    [
      'a finding the review refuted',
      ({ findings }) => {
        findings[1].review.verdict = 'refuted';
      },
      /link: no finding to show has it/,
    ],
    [
      'a finding the approver rejected',
      ({ findings }) => {
        findings[1].decision = { verdict: 'rejected' };
      },
      /link: no finding to show has it/,
    ],
    [
      'a finding that isn’t shown',
      ({ findings }) => {
        findings[1].changeIds = [];
      },
      /F2: has no change/,
    ],
    [
      'an update with no finding behind it',
      ({ findings }) => findings.splice(0),
      /the article changed/,
    ],
  ]) {
    it(`catches ${defect}`, () => {
      assert.match(check(alter).join('\n'), expected);
    });
  }

  it('keeps earlier updates and notes, and skips findings already published', () => {
    const published = makeAfter();
    const options = {
      after: structuredClone(published),
      before: published,
      claims,
      findings: makeFindings(),
      today: '2027-01-14',
    };
    assert.deepEqual(checkUpdate(options), []);

    options.after.updates[0].summary = 'Rewritten.';
    options.after.body.splice(1, 1);
    const errors = checkUpdate(options).join('\n');
    assert.match(errors, /An earlier update changed/);
    assert.match(errors, /The note before block 1 is gone/);
  });
});

describe('describeUpdate', () => {
  const file = { findings: makeFindings(), unchanged: [] };

  it('shows each change with what the article and the source say', () => {
    const body = describeUpdate({ after: makeAfter(), before, claims, file });
    assert.match(body.Findings, /“Use old-name\(\)”/);
    assert.match(body.Findings, /The function is new-name\(\)/);
    assert.match(body.Findings, /“new-name\(\)” \(https:\/\/www\.w3\.org/);
    assert.match(body['Replaced in place'], /#old” is now “.*#new”/);
    assert.equal(body['Left out'], undefined);
  });

  it('keeps CSS from becoming HTML or mentioning someone', () => {
    const body = describeUpdate({ after: makeAfter(), before, claims, file });
    assert.match(body.Findings, /a &lt;color>, and @<!-- -->supports/);
  });

  it('says when nothing changed', () => {
    const body = describeUpdate({
      after: before,
      before,
      claims,
      file: { findings: [], unchanged: [] },
    });
    assert.match(body['What’s Changed?'], /Nothing in the article/);
    assert.equal(body.Findings, undefined);
  });
});

describe('articles with notes', () => {
  it('counts only the original’s blocks, so a claim keeps its index', () => {
    assert.deepEqual(
      originalBody(makeAfter()).map(({ kind }) => kind),
      before.body.map(({ kind }) => kind),
    );
  });

  it('reads an article from its source, as git has it', async () => {
    const source = `import image from '@portfolio-assets/a.jpg';
import type { ArticleContent } from './article.types';
export const anArticle = { image, slug: 'an-article', title: 'It’s 100%' } satisfies ArticleContent;`;
    assert.deepEqual(await parseArticle(source, 'an-article'), {
      image: '@portfolio-assets/a.jpg',
      slug: 'an-article',
      title: 'It’s 100%',
    });
  });
});

describe('the reviewer’s report', () => {
  const report = 'Read it all.\n\n```json\n{ "findings": [] }\n```';

  it('reads the last JSON block', () => {
    assert.deepEqual(parseReport(report), { findings: [] });
    assert.throws(() => parseReport('Nothing.'), /no JSON block/);
  });

  it('is kept by the hook only when a review is waiting', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'refresh-'));
    const folder = path.join(root, 'review');
    const waiting = path.join(
      root,
      'node_modules/.cache/skills/refresh/waiting.json',
    );
    const transcript = path.join(root, 'agent.jsonl');
    writeFileSync(
      transcript,
      JSON.stringify({
        type: 'assistant',
        message: { content: [{ type: 'text', text: report }] },
      }),
    );
    mkdirSync(folder);
    mkdirSync(path.dirname(waiting), { recursive: true });
    const stop = () =>
      spawnSync(
        'node',
        [fileURLToPath(new URL('save-report.js', import.meta.url))],
        {
          encoding: 'utf8',
          input: JSON.stringify({
            agent_transcript_path: transcript,
            cwd: root,
          }),
        },
      );

    assert.equal(stop().status, 0);
    assert.equal(existsSync(path.join(folder, 'report.md')), false);

    writeFileSync(waiting, JSON.stringify({ folder }));
    assert.equal(stop().status, 0);
    assert.equal(readFileSync(path.join(folder, 'report.md'), 'utf8'), report);
    assert.equal(existsSync(waiting), false);
  });
});
