import { getArticle } from '@portfolio-content/articles';
import { updatedArticle } from '@portfolio-content/articles/updates.mock';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ArticleIntro } from './ArticleIntro';

describe('ArticleIntro', () => {
  it("shows the latest update after the article's facts and before the TL;DR (article D27)", () => {
    const { container } = render(<ArticleIntro article={updatedArticle} />);
    const text = container.textContent;

    expect(text).toContain('Updated 14 Dec 2026');
    expect(text).not.toContain('Updated 21 Mar 2021');
    expect(text.indexOf('Updated 14 Dec 2026')).toBeGreaterThan(
      text.indexOf('min read'),
    );
    expect(text.indexOf('Updated 14 Dec 2026')).toBeLessThan(
      text.indexOf('TL;DR'),
    );
  });

  it('shows no update for an article never updated (article D4)', () => {
    const { container } = render(
      <ArticleIntro
        article={getArticle({ slug: 'keys-to-an-accessibility-mindset' })}
      />,
    );

    expect(container.textContent).not.toContain('Updated');
  });
});
