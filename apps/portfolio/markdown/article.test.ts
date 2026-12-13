import {
  type ArticleBlock,
  type ArticleEntry,
  articles,
  getArticle,
} from '@portfolio-content/articles';
import { describe, expect, it } from 'vitest';

import { renderArticle } from './article';

const base = getArticle({
  slug: 'fluid-typography-with-css-clamp-is-my-new-favorite-thing',
});
const image = { height: 100, src: '/_next/static/media/a.png', width: 200 };

/** The twin of an article with only these blocks. */
function render(body: ArticleBlock[], rest: Partial<ArticleEntry> = {}) {
  return renderArticle({ article: { ...base, ...rest, body } });
}

describe('renderArticle', () => {
  it.each(articles)('holds every code block of $slug as written', (article) => {
    const twin = renderArticle({ article });

    for (const block of article.body) {
      if (block.kind === 'code') {
        expect(twin).toContain(`${block.language}\n${block.code}\n\`\`\``);
      }
    }

    expect(twin.startsWith('# ')).toBe(true);
  });

  it('names the original, and the articles either side', () => {
    const article = getArticle({
      slug: 'the-key-to-good-component-design-is-selfishness',
    });
    const twin = renderArticle({ article });

    expect(twin).toContain(
      `[Read on Smashing Magazine](${article.publication?.href ?? ''})`,
    );
    expect(twin).toContain('- [Newer: ');
    expect(twin).toContain('- [Older: ');
    expect(twin).toContain('## Made it this far?');
  });

  it('renders inline code, emphasis and strong text', () => {
    const twin = render([
      {
        kind: 'paragraph',
        text: [
          { kind: 'text', text: 'Use ' },
          { kind: 'code', text: '`a` *b*' },
          { kind: 'strong', text: 'now' },
          { kind: 'emphasis', text: 'please' },
        ],
      },
    ]);

    expect(twin).toContain('Use `` `a` *b* ``**now***please*');
  });

  it('renders nested and numbered lists', () => {
    const twin = render([
      {
        items: [
          {
            children: {
              items: [{ text: [{ kind: 'text', text: 'Inner' }] }],
              kind: 'list',
              ordered: false,
            },
            text: [{ kind: 'text', text: 'First' }],
          },
          { text: [{ kind: 'text', text: 'Second' }] },
        ],
        kind: 'list',
        ordered: true,
      },
    ]);

    expect(twin).toContain('1. First\n   - Inner\n2. Second');
  });

  it('renders a table, with pipes escaped', () => {
    const twin = render([
      {
        head: [
          [{ kind: 'text', text: 'Part' }],
          [{ kind: 'text', text: 'Role' }],
        ],
        kind: 'table',
        label: 'Parts',
        rows: [
          [[{ kind: 'code', text: 'a | b' }], [{ kind: 'text', text: 'Both' }]],
        ],
      },
    ]);

    expect(twin).toContain(
      '| Part | Role |\n| --- | --- |\n| `a \\| b` | Both |',
    );
  });

  it('renders quotes, media and demos', () => {
    const twin = render([
      {
        attribution: 'Bob Burns',
        kind: 'quote',
        paragraphs: [
          [{ kind: 'text', text: 'One' }],
          [{ kind: 'text', text: 'Two' }],
        ],
      },
      { kind: 'divider' },
      {
        caption: 'A video',
        description: 'A square turns.',
        kind: 'video',
        poster: image,
        src: `/articles/${base.slug}/a.mp4`,
      },
      {
        href: 'https://codepen.io/a/pen/b',
        kind: 'embed',
        provider: 'codepen',
        title: 'A demo',
      },
      {
        image: [
          { alt: 'One image', caption: 'Its caption', src: image },
          { alt: 'Another', src: image },
        ],
        kind: 'image',
      },
    ]);

    expect(twin).toContain('> One\n>\n> Two\n>\n> — Bob Burns\n\n---');
    expect(twin).toContain(
      `Video: [A video](https://danielyuschick.com/articles/${base.slug}/a.mp4)\n\nA square turns.`,
    );
    expect(twin).toContain(
      'CodePen demo: [A demo](https://codepen.io/a/pen/b)',
    );
    expect(twin).toContain('/_next/static/media/a.png)\n\nIts caption');
  });
});
