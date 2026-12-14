import {
  type ArticleEntry,
  articles,
  getArticle,
} from '@portfolio-content/articles';
import { updatedArticle } from '@portfolio-content/articles/updates.mock';
import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Announcer } from '@dy/react';

import { ArticleBody } from './ArticleBody';

// Highlighting whole articles is slow while every package's tests run at once
vi.setConfig({ testTimeout: 20_000 });

class ObserverStub {
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();
}

function renderBody(article: ArticleEntry) {
  return render(
    <Announcer>
      <ArticleBody article={article} />
    </Announcer>,
  );
}

const selfish = getArticle({
  slug: 'the-key-to-good-component-design-is-selfishness',
});
beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', ObserverStub);
  vi.stubGlobal('ResizeObserver', ObserverStub);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ArticleBody', () => {
  it.each(articles)('renders every block of $slug', (article) => {
    const { container } = renderBody(article);
    const { body } = article;
    const count = (kind: string) =>
      body.filter((block) => block.kind === kind).length;
    // A note shows its change's code too, when there is some
    const changes = (article.updates ?? []).flatMap((update) => update.changes);
    const noteCodes = body.filter(
      (block) =>
        block.kind === 'note' &&
        changes.some((change) => change.id === block.changeId && change.code),
    );

    expect(container.querySelectorAll('article pre')).toHaveLength(
      count('code') + noteCodes.length,
    );
    expect(container.querySelectorAll('article video')).toHaveLength(
      count('video'),
    );
    expect(container.querySelectorAll('article :is(h2, h3, h4)')).toHaveLength(
      count('heading'),
    );
    expect(
      screen.queryAllByRole('button', { name: /^Load the (demo|video): / }),
    ).toHaveLength(count('embed'));
  });

  it("keeps the code's text, and names each copy button (article D15, D18)", () => {
    const { container } = renderBody(selfish);
    const codes = selfish.body.flatMap((block) =>
      block.kind === 'code' ? [block.code] : [],
    );
    const names = screen
      .getAllByRole('button', { name: /^Copy: / })
      .map((button) => button.getAttribute('aria-label'));

    expect(
      [...container.querySelectorAll('pre')].map((pre) => pre.textContent),
    ).toEqual(codes);
    expect(new Set(names).size).toBe(codes.length);
  });

  it('gives the table its name and its headers', () => {
    renderBody(selfish);

    const table = screen.getByRole('table');

    expect(table.getAttribute('aria-label')).toBe(
      'The Modal’s composable pieces and their roles',
    );
    expect(within(table).getAllByRole('columnheader')).toHaveLength(2);
    expect(within(table).getAllByRole('rowheader')).toHaveLength(5);
  });

  it('shows each note before its passage, as a group (article D28, D29)', () => {
    renderBody(updatedArticle);

    const [first, second] = screen.getAllByRole('group');

    expect(first).toBe(
      screen.getByRole('group', { name: 'clamp() is supported everywhere' }),
    );
    expect(second).toBe(
      screen.getByRole('group', { name: 'The fallback is no longer needed' }),
    );
    expect(second?.nextElementSibling?.textContent).toBe(
      'Use min() and max().',
    );
  });

  it("counts a note's code with the article's other code (article D18)", () => {
    renderBody(updatedArticle);

    expect(
      screen
        .getAllByRole('button', { name: /^Copy: / })
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Copy: CSS code 1', 'Copy: CSS code 2', 'Copy: CSS code 3']);
  });
});
