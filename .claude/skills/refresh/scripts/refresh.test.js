import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  articleSlug,
  blockText,
  loadArticle,
  originalBody,
} from './article.js';
import {
  FULL_CHECK_DAYS,
  mainText,
  reasonsToCheck,
  takeSnapshot,
} from './changes.js';
import { compatSummary, findKeys } from './compat.js';
import {
  applyReview,
  checkClaims,
  checkFindings,
  coldFindings,
  roundsUsed,
} from './ledger.js';
import { summarizeRun } from './runs.js';
import { fetchPage, isSource, pageSays } from './sources.js';

// The scripts read articles from the repo root, where they always run, so the
// tests do too, wherever they're started from.
process.chdir(fileURLToPath(new URL('../../../..', import.meta.url)));

const article = {
  slug: 'an-article',
  summary: 'A summary.',
  body: [
    {
      kind: 'paragraph',
      text: [
        { kind: 'text', text: 'Only ' },
        { kind: 'code', text: 'clamp()' },
        { kind: 'text', text: ' works.' },
      ],
    },
  ],
};
const claim = {
  id: 'C1',
  block: 0,
  quote: 'Only clamp() works',
  kind: 'support',
  claim: 'It works.',
};
const summaryClaim = {
  ...claim,
  id: 'C9',
  block: 'summary',
  quote: 'A summary',
};
const ledger = (changes) => ({
  slug: 'an-article',
  claims: [{ ...claim, ...changes }, summaryClaim],
});
const finding = {
  id: 'F1',
  claims: ['C1'],
  change: 'It changed.',
  changedOn: '2026-04',
  significance: 'minor',
  sources: [{ url: 'https://www.w3.org/TR/', quote: 'It changed.' }],
};
const findings = (changes) => ({
  findings: [{ ...finding, ...changes }],
  unchanged: [{ claim: 'C9', reason: 'It still holds.' }],
});

describe('checkClaims', () => {
  it('passes a claim quoted across inline code', () => {
    assert.deepEqual(checkClaims({ article, ledger: ledger() }), []);
  });

  for (const [defect, changes] of Object.entries({
    'a quote the block doesn’t have': { quote: 'Only min() works' },
    'an empty quote': { quote: '' },
    'a block that doesn’t exist': { block: 7 },
    'an unknown kind': { kind: 'opinion' },
    'a feature MDN doesn’t have': {
      compat: ['css.types.color.color-contrast'],
    },
  })) {
    it(`catches ${defect}`, () => {
      assert.equal(checkClaims({ article, ledger: ledger(changes) }).length, 1);
    });
  }
});

describe('the TL;DR and summary', () => {
  it('catches a key point no claim covers', () => {
    const withPoints = { ...article, keyPoints: ['One.', 'Two.'] };
    const point = { ...claim, id: 'C2', block: 'keyPoints', quote: 'One.' };
    const { claims, slug } = ledger();
    const errors = checkClaims({
      article: withPoints,
      ledger: { slug, claims: [...claims, point] },
    });
    assert.deepEqual(errors, ['No claim covers the key point “Two.”']);
  });

  it('catches a summary no claim covers', () => {
    const only = { slug: 'an-article', claims: [claim] };
    assert.equal(checkClaims({ article, ledger: only }).length, 1);
  });
});

describe('checkFindings', () => {
  it('passes a finding with a source', () => {
    const errors = checkFindings({ findings: findings(), ledger: ledger() });
    assert.deepEqual(errors, []);
  });

  for (const [defect, changes] of Object.entries({
    'a claim with no outcome': { claims: [] },
    'a claim that isn’t in the ledger': { claims: ['C1', 'C2'] },
    'a vague date': { changedOn: 'last spring' },
    'no source': { sources: [] },
    'a source that isn’t allowed': {
      sources: [{ url: 'https://example.com/', quote: 'It changed.' }],
    },
    'a source with no quote': {
      sources: [{ url: 'https://www.w3.org/TR/', quote: ' ' }],
    },
  })) {
    it(`catches ${defect}`, () => {
      const errors = checkFindings({
        findings: findings(changes),
        ledger: ledger(),
      });
      assert.notEqual(errors.length, 0);
    });
  }
});

describe('a compat source', () => {
  const key = 'css.types.color.contrast-color';
  const check = (source) =>
    checkFindings({
      findings: findings({ sources: [source] }),
      ledger: ledger(),
    }).length;

  it('passes a version or an absence the data confirms', () => {
    assert.equal(check({ compat: key, support: { edge: '147' } }), 0);
    const oldKey = 'css.types.color.color-contrast';
    assert.equal(check({ compat: oldKey, support: null }), 0);
  });

  it('catches a version or an absence it doesn’t', () => {
    assert.equal(check({ compat: key, support: { edge: '99' } }), 1);
    assert.equal(check({ compat: key, support: null }), 1);
    assert.equal(check({ compat: key }), 1);
    assert.equal(check({ compat: 'css.nope', support: { edge: '1' } }), 1);
  });
});

describe('changedOn', () => {
  const check = (changedOn) =>
    checkFindings({ findings: findings({ changedOn }), ledger: ledger() })
      .length;

  it('takes a date or a range, in order', () => {
    assert.equal(check({ by: '2024-02-29' }), 0);
    assert.equal(check({ after: '2022-06-28', by: '2024-02-29' }), 0);
    assert.equal(check({ after: '2024-02-29', by: '2022-06-28' }), 1);
    assert.equal(check({ after: '2022-06-28' }), 1);
  });
});

describe('coldFindings', () => {
  it('hides earlier verdicts and decisions from the reviewer', () => {
    const file = findings({
      decision: { verdict: 'accepted' },
      earlierReviews: [{ verdict: 'refuted' }],
      review: { verdict: 'refuted' },
    });
    const cold = JSON.stringify(coldFindings(file));
    assert.doesNotMatch(cold, /accepted|refuted/);
  });
});

describe('sources', () => {
  it('allows only the listed hosts, over HTTPS', () => {
    assert.equal(isSource('https://www.w3.org/TR/css-color-5/'), true);
    assert.equal(isSource('http://www.w3.org/TR/css-color-5/'), false);
    assert.equal(isSource('https://www.w3.org.example.com/'), false);
    assert.equal(isSource('https://www.w3.org@example.com/'), false);
    assert.equal(isSource('not a url'), false);
  });

  it('refuses a redirect to a host that isn’t listed', async (context) => {
    context.mock.method(
      globalThis,
      'fetch',
      async () =>
        new Response(null, {
          status: 302,
          headers: { location: 'https://example.com/' },
        }),
    );
    await assert.rejects(fetchPage('https://www.w3.org/'), /allowed source/);
  });

  it('finds a quote across markup, entities and quote styles', () => {
    const html =
      '<p>It’s&nbsp;a <b>new</b>\n&lt;color&gt;</p><script>old</script>';
    assert.equal(pageSays({ html, quote: "It's a new <color>" }), true);
    assert.equal(pageSays({ html, quote: 'old' }), false);
  });
});

describe('compat', () => {
  it('finds a feature by part of its name', () => {
    assert.ok(findKeys('color-mix').includes('css.types.color.color-mix'));
  });

  it('dates support everywhere by the last browser to ship', () => {
    const summary = compatSummary('css.types.color.color-mix');
    assert.equal(summary.isEverywhere, true);
    assert.match(summary.everywhereSince, /^2023-/);
    assert.equal(compatSummary('css.types.color.color-contrast'), null);
  });
});

describe('applyReview', () => {
  it('adds one verdict to each finding', () => {
    const review = {
      findings: [{ id: 'F1', verdict: 'refuted', reason: 'It never shipped.' }],
      unchanged: [{ claim: 'C9', verdict: 'upheld', reason: 'It holds.' }],
      missed: [],
    };
    const result = applyReview({ findings: findings(), review });
    assert.deepEqual(result.errors, []);
    assert.equal(result.findings.findings[0].review.verdict, 'refuted');
  });

  it('keeps an upheld review, and asks again once the finding changes', () => {
    const review = {
      findings: [{ id: 'F1', verdict: 'upheld', reason: 'It holds.' }],
      unchanged: [{ claim: 'C9', verdict: 'upheld', reason: 'It holds.' }],
      missed: [],
    };
    const { findings: upheld } = applyReview({ findings: findings(), review });
    assert.deepEqual(coldFindings(upheld), { findings: [], unchanged: [] });

    const [first] = upheld.findings;
    const reworded = {
      ...upheld,
      findings: [{ ...first, change: 'Something else changed.' }],
    };
    const cold = coldFindings(reworded);
    assert.deepEqual(
      [cold.findings.map(({ id }) => id), cold.unchanged],
      [['F1'], []],
    );
  });

  it('counts the rounds of this check only', () => {
    const rounds = [{ asOf: '2026-11-01' }, { asOf: '2026-12-01' }];
    assert.equal(roundsUsed({ asOf: '2026-12-01', rounds }), 1);
    assert.equal(roundsUsed({ asOf: '2026-12-01' }), 0);
  });

  it('catches a finding the reviewer skipped', () => {
    const review = {
      findings: [],
      unchanged: [{ claim: 'C9', verdict: 'upheld', reason: 'It holds.' }],
      missed: [],
    };
    const { errors } = applyReview({ findings: findings(), review });
    assert.equal(errors.length, 1);
  });
});

describe('what changed since the last check', () => {
  const key = 'css.types.color.color-mix';
  const url = 'https://www.w3.org/TR/';
  const snapshot = (page, checkedAt = '2026-12-01') =>
    takeSnapshot({
      article,
      checkedAt,
      findings: findings(),
      ledger: ledger({ compat: [key] }),
      load: async () => page,
    });
  const reasons = async (page, now = '2026-12-14') =>
    reasonsToCheck({
      before: await snapshot('<main>Old</main>'),
      after: await snapshot(page, now),
      now,
    });

  it('skips an article when only a page’s menus changed', async () => {
    assert.deepEqual(await reasons('<nav>New</nav><main>Old</main>'), []);
    assert.equal(mainText('<nav>New</nav><main>Old</main>'), 'Old');
  });

  it('checks an article when a page it cites changed', async () => {
    const found = await reasons('<main>New</main>');
    assert.deepEqual(found, [`The page changed: ${url}`]);
  });

  it('checks an article when its support data changed', async () => {
    const before = await snapshot('Old');
    const after = { ...before, compat: { [key]: 'another' } };
    const found = reasonsToCheck({ after, before, now: '2026-12-14' });
    assert.deepEqual(found, [`The support data changed: ${key}`]);
  });

  it('checks an article that’s new or overdue', async () => {
    const after = await snapshot('Old');
    assert.equal(reasonsToCheck({ after, now: '2026-12-14' }).length, 1);
    const later = new Date(
      Date.parse('2026-12-01') + FULL_CHECK_DAYS * 24 * 60 * 60 * 1000,
    );
    const now = later.toISOString().slice(0, 10);
    assert.equal((await reasons('<main>Old</main>', now)).length, 1);
  });
});

describe('summarizeRun', () => {
  const result = {
    duration_ms: 1500,
    modelUsage: {
      sonnet: {
        cacheCreationInputTokens: 10,
        cacheReadInputTokens: 100,
        inputTokens: 2,
        outputTokens: 5,
      },
    },
    num_turns: 3,
    total_cost_usd: 0.5,
  };
  const summarize = (changes) =>
    summarizeRun({
      findings: findings(),
      kind: 'check',
      result,
      slug: 'an-article',
      ...changes,
    });

  it('keeps cached tokens apart from new ones', () => {
    const { models, seconds } = summarize();
    assert.deepEqual(models.sonnet, { new: 12, cached: 100, output: 5 });
    assert.equal(seconds, 2);
  });

  it('refuses anything but a run’s result', () => {
    assert.throws(() => summarize({ result: {} }), /claude -p/);
    assert.throws(() => summarize({ kind: 'other' }), /Unknown kind/);
  });
});

describe('articles', () => {
  it('reads a real article, with its images as paths', async () => {
    const loaded = await loadArticle(
      'a-deep-dive-into-css-individual-transform-properties',
    );
    // An update's notes have no text of their own, so read the original
    assert.notEqual(originalBody(loaded).map(blockText).join('').length, 0);
  });

  it('refuses an article that’s out of scope, or no article', () => {
    const slug = 'the-key-to-good-component-design-is-selfishness';
    assert.throws(() => articleSlug(['--article', slug]), /out of scope/);
    assert.throws(
      () => articleSlug(['--article', '../secrets']),
      /one article/,
    );
    assert.throws(() => articleSlug([]), /one article/);
  });
});
