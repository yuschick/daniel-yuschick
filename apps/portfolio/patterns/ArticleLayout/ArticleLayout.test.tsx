import {
  type ArticleEntry,
  getArticle,
  getContents,
} from '@portfolio-content/articles';
import { Announcer } from '@portfolio-patterns/Announcer';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ArticleLayout } from './ArticleLayout';

// Highlighting whole articles is slow while every package's tests run at once
vi.setConfig({ testTimeout: 20_000 });

class ObserverStub {
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();
}

const renderLayout = (article: ArticleEntry) =>
  render(
    <Announcer>
      <ArticleLayout article={article} />
    </Announcer>,
  );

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

describe('ArticleLayout', () => {
  it('has the TL;DR closed, the original and one contents list (article D9)', () => {
    renderLayout(selfish);

    expect(screen.getByText('TL;DR').closest('details')?.open).toBe(false);
    expect(
      screen
        .getByRole('link', { name: 'Read on Smashing Magazine' })
        .getAttribute('href'),
    ).toBe(selfish.publication?.href);
    expect(document.querySelectorAll('[data-contents] a')).toHaveLength(
      getContents(selfish).length,
    );
  });

  it('has the contents before the article, so a keyboard reaches them first (article D9)', () => {
    renderLayout(selfish);

    const contents = screen.getByRole('region', { name: 'On this page' });
    const article = screen.getByRole('article', { name: selfish.title });

    expect(
      contents.compareDocumentPosition(article) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('shows only what the article has, and one set of tools (article D4, D24)', () => {
    const withoutKeyPoints = { ...short };
    delete withoutKeyPoints.keyPoints;
    renderLayout(withoutKeyPoints);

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
