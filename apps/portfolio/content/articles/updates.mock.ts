import type { ArticleEntry, ArticleUpdate } from './article.types';
import { getArticle } from './articles';

/** A change with code that works today, and its source. */
export const changeWithCode = {
  code: {
    code: '.title {\n  font-size: clamp(1rem, 4vw, 2rem);\n}',
    language: 'css',
  },
  id: 'clamp-support',
  sources: [
    {
      href: 'https://caniuse.com/css-math-functions',
      label: 'Can I use: clamp()',
    },
  ],
  text: [[{ kind: 'text', text: 'Every current browser supports clamp().' }]],
  title: 'clamp() is supported everywhere',
} satisfies ArticleUpdate['changes'][number];

/** A change with no code that does the same today, so its text says so. */
export const changeWithoutCode = {
  id: 'min-max-fallback',
  sources: [
    {
      href: 'https://developer.mozilla.org/docs/Web/CSS/clamp',
      label: 'MDN: clamp()',
    },
  ],
  text: [
    [
      {
        kind: 'text',
        text: 'The min() and max() fallback is no longer needed.',
      },
    ],
    [
      {
        kind: 'text',
        text: 'There is no replacement code, because none is needed.',
      },
    ],
  ],
  title: 'The fallback is no longer needed',
} satisfies ArticleUpdate['changes'][number];

/** An earlier change to the same passage, which a later one replaced (article D30). */
export const replacedChange = {
  id: 'safari-partial',
  sources: [],
  text: [[{ kind: 'text', text: 'Safari supports clamp() in part.' }]],
  title: 'Safari supports clamp() in part',
} satisfies ArticleUpdate['changes'][number];

/** Two updates, newest first: a significant one, and an older one Daniel made himself. */
export const sampleUpdates: ArticleUpdate[] = [
  {
    changes: [changeWithCode, changeWithoutCode],
    date: '2026-12-14',
    isSignificant: true,
    summary:
      'Every current browser supports clamp(), so its fallback is no longer needed.',
  },
  {
    changes: [replacedChange],
    date: '2021-03-21',
    isSignificant: false,
    summary: 'Safari supports clamp() in part.',
  },
];

/**
 * A sample article with several updates, first published here, whose notes
 * show the newer update's two changes. The older change's note was replaced.
 */
export const updatedArticle: ArticleEntry = {
  ...getArticle({ slug: 'keys-to-an-accessibility-mindset' }),
  body: [
    { kind: 'heading', level: 2, text: 'Browser support' },
    { changeId: 'clamp-support', kind: 'note' },
    { code: 'h1 { font-size: 2rem; }', kind: 'code', language: 'css' },
    { changeId: 'min-max-fallback', kind: 'note' },
    {
      kind: 'paragraph',
      text: [{ kind: 'text', text: 'Use min() and max().' }],
    },
    { code: 'h2 { font-size: 1.5rem; }', kind: 'code', language: 'css' },
  ],
  publication: undefined,
  updates: sampleUpdates,
};
