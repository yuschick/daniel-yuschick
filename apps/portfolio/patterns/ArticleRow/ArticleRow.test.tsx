import { type ArticleEntry, getArticle } from '@portfolio-content/articles';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ArticleRow } from './ArticleRow';

const article: ArticleEntry = getArticle({
  slug: 'switching-it-up-with-htmls-latest-control',
});

describe('ArticleRow', () => {
  it("names the article by its heading, which is its page's link (writing D9)", () => {
    render(<ArticleRow article={article} />);

    const heading = screen.getByRole('heading', { level: 3 });

    expect(
      screen.getByRole('article', { name: article.title }).contains(heading),
    ).toBe(true);
    expect(heading.closest('a')?.getAttribute('href')).toBe(article.href);
  });

  it('names the original by its publication and title', () => {
    render(<ArticleRow article={article} />);

    expect(
      screen
        .getByRole('link', {
          name: `Read on Smashing Magazine: ${article.title}`,
        })
        .getAttribute('href'),
    ).toBe(article.publication?.href);
  });

  it('lists its tags in their fixed order (writing D18)', () => {
    render(<ArticleRow article={{ ...article, tags: ['html', 'css'] }} />);

    expect(
      within(screen.getByRole('list', { name: 'Topics' }))
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toEqual(['CSS', 'HTML']);
  });

  it('shows no publication for an article first published here', () => {
    render(<ArticleRow article={{ ...article, publication: undefined }} />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.queryByText('Smashing Magazine')).toBeNull();
  });
});
