import {
  type ArticleEntry,
  articles,
  getArticle,
  getContents,
} from '@portfolio-content/articles';
import { Announcer } from '@portfolio-patterns/Announcer';
import { ArticleIntro } from '@portfolio-patterns/ArticleIntro';
import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ArticleBody } from './ArticleBody';

class ObserverStub {
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();
}

function renderBody(article: ArticleEntry) {
  return render(
    <Announcer>
      <ArticleBody article={article} leadsSection={false} />
    </Announcer>,
  );
}

const selfish = getArticle({
  slug: 'the-key-to-good-component-design-is-selfishness',
});
const short = getArticle({
  slug: 'fluid-typography-with-css-clamp-is-my-new-favorite-thing',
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

    expect(container.querySelectorAll('article pre')).toHaveLength(
      count('code'),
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

  it('has a bar only when it has contents (article D4)', () => {
    renderBody(short);

    expect(document.querySelector('[data-contents-bar]')).toBeNull();
  });
});

describe('ArticleIntro', () => {
  const renderIntro = (article: ArticleEntry) =>
    render(
      <Announcer>
        <ArticleIntro article={article} />
      </Announcer>,
    );

  it('has the TL;DR closed, the original and the contents', () => {
    renderIntro(selfish);

    expect(screen.getByText('TL;DR').closest('details')?.open).toBe(false);
    expect(
      screen
        .getByRole('link', { name: 'Read on Smashing Magazine' })
        .getAttribute('href'),
    ).toBe(selfish.publication?.href);
    // One list for the aside and one for the disclosure, and CSS shows one (D9)
    expect(document.querySelectorAll('a[href^="#"]')).toHaveLength(
      getContents(selfish).length * 2,
    );
  });

  it('shows only what the article has, and one set of tools (article D4, D24)', () => {
    const withoutKeyPoints = { ...short };
    delete withoutKeyPoints.keyPoints;
    renderIntro(withoutKeyPoints);

    expect(screen.queryByText('TL;DR')).toBeNull();
    expect(screen.queryByText('On this page')).toBeNull();
    expect(screen.queryByRole('link', { name: /^Read on/ })).toBeNull();
    expect(
      screen
        .getAllByRole('link', { name: 'View as Markdown' })
        .map((link) => link.getAttribute('href')),
    ).toEqual([`${short.href}.md`]);
  });
});
