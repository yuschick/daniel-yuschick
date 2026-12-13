/** The sites an article can show a demo or a video from. */
export type EmbedProvider = 'codepen' | 'vimeo';

export interface EmbedText {
  /** What the embed is, over its title on the page and before its link in the twin. */
  eyebrow: string;
  load: string;
  note: string;
  open: string;
}

/**
 * Each site's fixed copy, for EmbedBlock and the Markdown twins (article D1).
 * It's its own file because EmbedBlock runs in the browser, and
 * `article-page.ts` would bring every article with it.
 */
export const embedText = {
  codepen: {
    eyebrow: 'CodePen demo',
    load: 'Load the demo',
    note: 'Loads from codepen.io only when you ask it to.',
    open: 'Open on CodePen',
  },
  vimeo: {
    eyebrow: 'Vimeo video',
    load: 'Load the video',
    note: 'Loads from vimeo.com only when you ask it to.',
    open: 'Open on Vimeo',
  },
} satisfies Record<EmbedProvider, EmbedText>;
