import { describe, expect, it } from 'vitest';

import { articles } from './articles';
import { describeArticles, tagLabels } from './tags';

describe('tagLabels', () => {
  it('keeps one order, whatever order a file lists them in', () => {
    expect(tagLabels({ tags: ['html', 'css', 'accessibility'] })).toEqual([
      'Accessibility',
      'CSS',
      'HTML',
    ]);
  });
});

describe('describeArticles', () => {
  it('counts the articles and names each of their tags once', () => {
    expect(
      describeArticles({
        articles: [{ tags: ['css', 'html'] }, { tags: ['css', 'react'] }],
      }),
    ).toBe('2 articles on CSS, HTML and React');
  });

  it('reads naturally for one article and one or two tags', () => {
    expect(describeArticles({ articles: [{ tags: ['css'] }] })).toBe(
      '1 article on CSS',
    );
    expect(
      describeArticles({ articles: [{ tags: ['design-systems', 'css'] }] }),
    ).toBe('1 article on CSS and design systems');
  });
});

describe("the articles' tags", () => {
  it('gives every article at least one, with none repeated', () => {
    for (const { tags } of articles) {
      expect(tags.length).toBeGreaterThan(0);
      expect(new Set(tags).size).toBe(tags.length);
    }
  });
});
