import axisDiagram1Image from '@portfolio-assets/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/axis-diagram-1.jpeg';
import axisDiagram2Image from '@portfolio-assets/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/axis-diagram-2.jpeg';
import codepenDemo1PosterImage from '@portfolio-assets/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/codepen-demo-1-poster.jpg';
import logicalBoxModelImage from '@portfolio-assets/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/logical-box-model.jpeg';
import siteDemo1PosterImage from '@portfolio-assets/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/site-demo-1-poster.jpg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/css-logical-properties-are-the-future-of-the-web-and-i18n.md` (0ab96aa). */
export const cssLogicalPropertiesAreTheFutureOfTheWebAndI18n = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I can’t remember how many years ago it was, but during my first interview for a Frontend position, I was asked to sketch out the CSS box model. I outlined the margins, borders, and padding and even denoted each side with its physical description–left, right, top and bottom.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I had committed that model to memory, and have never really reconsidered it since. It never occurred to me that something so fundamental could change. Yet here I am, writing an article to tell you that it, in fact, has.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Enter Logical Properties',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Properties like top and left are physical in nature. They describe the specific side of an element, and stay attached to that physical location no matter how that element may render. Whereas, logical properties describe locations of an element based on the content flow, like start and end.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Why is this important?',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If we’re going to adjust our fundamental approach to writing and visualizing CSS, it’s fair to ask why.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The web has firmly shifted into an expectation of responsive, user-friendly sites and products. That fluidity has allowed the platform to scale at tremendous rates, and has fully altered entire markets and industries.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But in the pursuit of supporting more and more devices, what happens if one of those devices isn’t in English? Or French? Or any other language that flows from top to bottom, left to right?',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Building inclusive products doesn’t mean supporting devices, but supporting the people using them.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Looking at Hebrew specifically, a language written and read from right to left, there’re plenty of styling challenges in handling this minor variation. Instances of ',
        },
        {
          kind: 'code',
          text: 'text-align: left',
        },
        {
          kind: 'text',
          text: ' would need to be conditionally updated to ',
        },
        {
          kind: 'code',
          text: 'text-align: right',
        },
        {
          kind: 'text',
          text: ' or an entirely separate set of styles is loaded, essentially creating a second unique version of the site or product.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What happens then with Japanese, where text flows from top to bottom, and content from right to left? Or Mongolian where the text flows the same, but the content is flipped to flow left to right?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Previously, elements were positioned with CSS physically into place where content would start or end with properties like ',
        },
        {
          kind: 'code',
          text: 'bottom',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'left',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'right',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'top',
        },
        {
          kind: 'text',
          text: '. Then depending on the specific use case or situation, like Hebrew, reposition everything again.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is where CSS Logical Properties shine. When writing ',
        },
        {
          kind: 'code',
          text: 'text-align: left',
        },
        {
          kind: 'text',
          text: ', it’s likely because the text should be positioned where the content is expected to ',
        },
        {
          kind: 'emphasis',
          text: 'start',
        },
        {
          kind: 'text',
          text: '. Only, as mentioned, content doesn’t always start at the left. So what would be ideal is something like ',
        },
        {
          kind: 'code',
          text: 'text-align: start',
        },
        {
          kind: 'text',
          text: ' to ensure our content is aligned with its expected starting point.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'And that’s exactly what CSS Logical Properties do.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Logical Approach',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We’re likely familiar with how the web is broken into two main axes– X and Y. While this hasn’t changed, the naming conventions have.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The horizontal, X-axis becomes the ',
        },
        {
          kind: 'strong',
          text: 'inline',
        },
        {
          kind: 'text',
          text: '-axis, while the vertical, Y-axis becomes the ',
        },
        {
          kind: 'strong',
          text: 'block',
        },
        {
          kind: 'text',
          text: '-axis. But before breaking down individual property comparisons, let’s dig a little deeper into understanding the ',
        },
        {
          kind: 'strong',
          text: 'inline',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'strong',
          text: 'block',
        },
        {
          kind: 'text',
          text: ' axes and how they relate to this shift to logical properties.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Logical Axes',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The ',
        },
        {
          kind: 'strong',
          text: 'inline',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'strong',
          text: 'block',
        },
        {
          kind: 'text',
          text: ' axes determine the content and document flow of a page. Each axis, though, and their corresponding flow, can be set using two CSS properties - ',
        },
        {
          kind: 'code',
          text: 'direction',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'Inline Axis (direction)',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The ',
        },
        {
          kind: 'code',
          text: 'direction',
        },
        {
          kind: 'text',
          text: ' property affects the ',
        },
        {
          kind: 'strong',
          text: 'inline',
        },
        {
          kind: 'text',
          text: ' axis. This property can be used to set the flow (or direction) of text, columns, and horizontal overflow from left to right or, like in the case of Arabic or Hebrew, right to left.',
        },
      ],
    },
    {
      code: 'direction: rtl | ltr;',
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 4,
      text: 'Block Axis (writing-mode)',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: ' property affects the ',
        },
        {
          kind: 'strong',
          text: 'block',
        },
        {
          kind: 'text',
          text: ' axis. This property can be used to set the flow of block-level containers either horizontally or, like in the case of Japanese, vertically.',
        },
      ],
    },
    {
      code: 'writing-mode: horizontal-tb | vertical-lr | vertical-rl;',
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The three keyword values shown here represent:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'horizontal-tb: Horizontal, top to bottom',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'vertical-lr: Vertical, left to right',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'vertical-rl: Vertical, right to left',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'What happens to the axes when direction or writing-mode are set?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Logical properties will replace styles like ',
        },
        {
          kind: 'code',
          text: 'text-align: left',
        },
        {
          kind: 'text',
          text: ' with ',
        },
        {
          kind: 'code',
          text: 'text-align: start',
        },
        {
          kind: 'text',
          text: '. This is because, when defining the ',
        },
        {
          kind: 'code',
          text: 'direction',
        },
        {
          kind: 'text',
          text: ' property, the ',
        },
        {
          kind: 'code',
          text: 'start',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'end',
        },
        {
          kind: 'text',
          text: ' points of the ',
        },
        {
          kind: 'strong',
          text: 'inline',
        },
        {
          kind: 'text',
          text: ' axis are set.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In Latin languages, setting ',
        },
        {
          kind: 'code',
          text: 'direction: ltr',
        },
        {
          kind: 'text',
          text: ' will define the ',
        },
        {
          kind: 'code',
          text: 'start',
        },
        {
          kind: 'text',
          text: ' of the ',
        },
        {
          kind: 'strong',
          text: 'inline',
        },
        {
          kind: 'text',
          text: ' axis to the left. Whereas, in a language like Hebrew, ',
        },
        {
          kind: 'code',
          text: 'direction: rtl',
        },
        {
          kind: 'text',
          text: ' will define the ',
        },
        {
          kind: 'code',
          text: 'start',
        },
        {
          kind: 'text',
          text: ' of the ',
        },
        {
          kind: 'strong',
          text: 'inline axis',
        },
        {
          kind: 'text',
          text: ' to the right.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Aligning content with ',
        },
        {
          kind: 'code',
          text: 'text-align: start',
        },
        {
          kind: 'text',
          text: ' will align the text to the start of the ',
        },
        {
          kind: 'strong',
          text: 'inline axis',
        },
        {
          kind: 'text',
          text: ', relative to its ',
        },
        {
          kind: 'code',
          text: 'direction',
        },
        {
          kind: 'text',
          text: ' value.',
        },
      ],
    },
    {
      image: {
        alt: 'How the direction property affects the inline axis flow',
        src: axisDiagram1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The ',
        },
        {
          kind: 'strong',
          text: 'block',
        },
        {
          kind: 'text',
          text: ' axis is where changes to the page can become dramatic. It’s one thing to define the ',
        },
        {
          kind: 'code',
          text: 'direction',
        },
        {
          kind: 'text',
          text: ' of the content flow, but another to define the flow of block content and containers with ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For this, maybe it’ll help to show the graphic first.',
        },
      ],
    },
    {
      image: {
        alt: 'How the writing-mode property affects the block and inline axes',
        src: axisDiagram2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Notice in the graphic, when rotating the ',
        },
        {
          kind: 'strong',
          text: 'block',
        },
        {
          kind: 'text',
          text: ' axis into a vertical position with ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: ', the ',
        },
        {
          kind: 'strong',
          text: 'inline',
        },
        {
          kind: 'text',
          text: ' axis rotates with it. This is what Flexbox has been teaching us all these years when changing its direction between ',
        },
        {
          kind: 'code',
          text: 'row',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'column',
        },
        {
          kind: 'text',
          text: '. When changing the ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: ' from horizontal to vertical, both axes rotate.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Little did I know, Flexbox and Grid had been preparing us for this logical approach for years.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is where logical properties and values come into play.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If an image has a ',
        },
        {
          kind: 'code',
          text: 'margin-left',
        },
        {
          kind: 'text',
          text: ' value creating distance between it and some text while the ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: ' is in a horizontal state, what happens to that margin when the ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: ' shifts to vertical? The vertical flow will place the text above the image, while the image’s margin is still on its left.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The image doesn’t need a margin on its left side, but a margin at the ',
        },
        {
          kind: 'code',
          text: 'start',
        },
        {
          kind: 'text',
          text: ' of its ',
        },
        {
          kind: 'strong',
          text: 'inline',
        },
        {
          kind: 'text',
          text: ' axis.',
        },
      ],
    },
    {
      href: 'https://codepen.io/Yuschick/pen/qBaRWJY',
      kind: 'embed',
      provider: 'codepen',
      title: 'Physical and logical margins',
    },
    {
      caption: 'Physical and logical margins as the writing mode changes',
      description:
        'Two cards hold text with an image to its right, one spaced with margin-left and one with margin-inline-start. When the writing mode turns vertical, the images move below the text. Only the logical margin moves with them.',
      kind: 'video',
      poster: codepenDemo1PosterImage,
      src: '/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/codepen-demo-1.mp4',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Logical properties are aligned relative to the ',
        },
        {
          kind: 'code',
          text: 'start',
        },
        {
          kind: 'text',
          text: ' and `end points of their respective axis, regardless of how those axes flow.',
        },
      ],
    },
    {
      image: {
        alt: 'Comparing the physical and logical CSS box models',
        src: logicalBoxModelImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'CSS Logical Properties require a shift in how elements are seen, both visually and mentally. An element will no longer have a ',
        },
        {
          kind: 'code',
          text: 'width',
        },
        {
          kind: 'text',
          text: ' value, but an ',
        },
        {
          kind: 'code',
          text: 'inline-size',
        },
        {
          kind: 'text',
          text: ' value, defining its size along the inline axis. No longer a ',
        },
        {
          kind: 'code',
          text: 'height',
        },
        {
          kind: 'text',
          text: ' value, but ',
        },
        {
          kind: 'code',
          text: 'block-size',
        },
        {
          kind: 'text',
          text: '. And text will no longer be aligned with physical values like ',
        },
        {
          kind: 'code',
          text: 'left',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'right',
        },
        {
          kind: 'text',
          text: ' but with logical values like ',
        },
        {
          kind: 'code',
          text: 'start',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'end',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Physical → Logical Examples',
    },
    {
      items: [
        {
          text: [
            {
              kind: 'code',
              text: 'border/margin/padding-left',
            },
            {
              kind: 'text',
              text: ' → ',
            },
            {
              kind: 'code',
              text: 'border/margin/padding-inline-start',
            },
          ],
        },
        {
          text: [
            {
              kind: 'code',
              text: 'border/margin/padding-right',
            },
            {
              kind: 'text',
              text: ' → ',
            },
            {
              kind: 'code',
              text: 'border/margin/padding-inline-end',
            },
          ],
        },
        {
          text: [
            {
              kind: 'code',
              text: 'border/margin/padding-top',
            },
            {
              kind: 'text',
              text: ' → ',
            },
            {
              kind: 'code',
              text: 'border/margin/padding-block-start',
            },
          ],
        },
        {
          text: [
            {
              kind: 'code',
              text: 'border/margin/padding-bottom',
            },
            {
              kind: 'text',
              text: ' → ',
            },
            {
              kind: 'code',
              text: 'border/margin/padding-block-end',
            },
          ],
        },
        {
          text: [
            {
              kind: 'code',
              text: '(min/max-)height',
            },
            {
              kind: 'text',
              text: ' → ',
            },
            {
              kind: 'code',
              text: '(min/max-)block-size',
            },
          ],
        },
        {
          text: [
            {
              kind: 'code',
              text: '(min/max-)width',
            },
            {
              kind: 'text',
              text: ' → ',
            },
            {
              kind: 'code',
              text: '(min/max-)inline-size',
            },
          ],
        },
        {
          text: [
            {
              kind: 'code',
              text: 'top/bottom',
            },
            {
              kind: 'text',
              text: ' → ',
            },
            {
              kind: 'code',
              text: 'inset-block',
            },
          ],
        },
        {
          text: [
            {
              kind: 'code',
              text: 'left/right',
            },
            {
              kind: 'text',
              text: ' → ',
            },
            {
              kind: 'code',
              text: 'inset-inline',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Getting Started with Logical Properties',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After coming across logical properties, I was excited to use them in a practical setting–something more than exploratory tinkering in CodePen. So, despite having no intention on translating my personal website to any other language, I set out to refactor it with logical properties.',
        },
      ],
    },
    {
      caption: 'CSS Logical properties in full effect',
      description:
        'Daniel’s old website scrolls by in a horizontal layout. Then its writing mode is changed in DevTools, and the whole page turns to read from right to left, with its spacing intact.',
      kind: 'video',
      poster: siteDemo1PosterImage,
      src: '/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/site-demo-1.mp4',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Support & Scope',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As with everything, browser support must be considered before implementing any change, much less something that overhauls just about everything.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While some logical properties have decent support like ',
        },
        {
          kind: 'code',
          text: 'inline-',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'block-size',
        },
        {
          kind: 'text',
          text: ', each property seems to be supported in different environments. So I went the route of writing a bunch of ',
        },
        {
          kind: 'code',
          text: '@supports',
        },
        {
          kind: 'text',
          text: ' queries.',
        },
      ],
    },
    {
      code: `const Headline = styled.h2\`
  border-bottom: 1px solid var(--colors-core-dark);
  border-top: 1px solid var(--colors-core-dark);
  color: var(--colors-core-accent);
  display: inline-block;
  font-family: var(--fonts-secondary);
  font-size: min(max(1.25rem, 2vw), 1.5rem);
  font-weight: 700;
  letter-spacing: -1px;
  line-height: 1;
  margin: 0 auto;
  padding: 0.45rem 1rem;
  text-transform: uppercase;

  @supports (border-block: 1px) {
    border-block: 1px solid var(--colors-core-dark);
    border-inline: 0;
  }

  @supports (padding-block: 1rem) {
    padding-block: 0.45rem;
    padding-inline: 1rem;
  }

  @supports (font-size: clamp(1.25rem, 2vw, 1.5rem)) {
    font-size: clamp(1.25rem, 2vw, 1.5rem);
  }
\``,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'All the queries add to the amount of code, for sure. However, for my personal project like this, I don’t mind the trade off.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Gotchas',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Property Support',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Not every property has a logical equivalent or support yet. For example, ',
        },
        {
          kind: 'code',
          text: 'clip-path',
        },
        {
          kind: 'text',
          text: ' and linear gradient values are not able to be defined with logical values. The former can be seen in the image of my personal site’s header.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Conflicting Approaches',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Additionally, using logical properties doesn’t overwrite physical ones. Let’s look at an element with padding and an absolute position.',
        },
      ],
    },
    {
      code: `const Item = styled.li\`
  border-top: 1px solid var(--colors-core-accent);
  margin: 0 0.5em;

  @supports (margin-block: 1rem) {
    margin-block: 0;
    margin-inline: 0.5rem;
  }

  @supports (border-block: 1px) {
    border-block-start: 1px solid var(--colors-core-accent);
  }
\``,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What I had originally expected was for the ',
        },
        {
          kind: 'code',
          text: 'margin-block/inline',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'border-block-start',
        },
        {
          kind: 'text',
          text: ' values to overwrite their physical equivalents of ',
        },
        {
          kind: 'code',
          text: 'margin',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'border-top',
        },
        {
          kind: 'text',
          text: '. However, they did not.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this case, the element rendered styles for ',
        },
        {
          kind: 'code',
          text: 'margin',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'border-top',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'border-block-start',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'margin-block/inline',
        },
        {
          kind: 'text',
          text: '. This obviously created alignment issues in the UI as the ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: ' changed and styles clashed.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To avoid this, I, again, turned to supports queries, but this time with the ',
        },
        {
          kind: 'code',
          text: 'not',
        },
        {
          kind: 'text',
          text: ' keyword.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Is this getting to be a lot of CSS to write? Sure. And again, probably not an ideal approach at this time for professional products with multiple developers having to read this. However, for the use case of my own site, and to experiment with the features, I’m comfortable with it.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By using ',
        },
        {
          kind: 'code',
          text: 'supports',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'supports not',
        },
        {
          kind: 'text',
          text: ' physical and logical properties can be rendered without conflicting with each other.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Shorthand',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When writing my styles, I tend to include frequent shorthanded properties, especially ',
        },
        {
          kind: 'code',
          text: 'margin',
        },
        {
          kind: 'text',
          text: ' and `padding.',
        },
      ],
    },
    {
      code: `{
  padding: 1rem 0 1.5rem 0.5rem;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this example, this style would apply a padding to all four sides of the element. But how does CSS know if those are physical or logical values? It doesn’t. As of now, it would render with physical properties.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The approach with logical properties would be to specify a value for both ends of both axes.',
        },
      ],
    },
    {
      code: `{
  padding-block-start: 1rem;
  padding-block-end: 1.5rem;
  padding-inline-start: 0.5rem;
  padding-inline-end: 0;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, just because the traditional ',
        },
        {
          kind: 'code',
          text: 'padding',
        },
        {
          kind: 'text',
          text: ' shorthand doesn’t work with logical properties yet, doesn’t mean there aren’t some logical shorthand alternatives already.',
        },
      ],
    },
    {
      code: `{
  padding-block: 1rem 1.5rem;
  padding-inline: 0.5rem 0;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Using the shorthand properties of ',
        },
        {
          kind: 'code',
          text: 'padding-block',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'padding-inline',
        },
        {
          kind: 'text',
          text: ', values for the ',
        },
        {
          kind: 'code',
          text: 'start',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'end',
        },
        {
          kind: 'text',
          text: ' positions for each can be defined in a single property for each axis.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Recap',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As the web evolves and the expectations for inclusive products become more broad, the shift from physical layouts to logical ones will be a requirement.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'No longer will the spacing on the ',
        },
        {
          kind: 'emphasis',
          text: 'left',
        },
        {
          kind: 'text',
          text: ' side of an image matter, but the spacing preceding it along its axis will, because left is not always the same thing to everybody.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I never thought such a fundamental piece of web development could change, but I was wrong, and I’m so excited that I was.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Resources',
    },
    {
      items: [
        {
          text: [
            {
              href: 'https://medium.com/r/?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DEmdg4aj8O6U%26ab_channel%3DCSSMastersIsrael',
              kind: 'link',
              label: 'Elad Shechter Video (Youtube)',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://medium.com/r/?url=https%3A%2F%2Fwebdesign.tutsplus.com%2Ftutorials%2Fhow-to-use-css-logical-properties--cms-33024',
              kind: 'link',
              label:
                'Anna Monus - How to use CSS Logical Properties to Control Layout',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://medium.com/r/?url=https%3A%2F%2Fcss-tricks.com%2Flate-to-logical%2F',
              kind: 'link',
              label: 'Adam Argyle - Late to Logical (CSS Tricks)',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://medium.com/r/?url=https%3A%2F%2Fdeveloper.mozilla.org%2Fen-US%2Fdocs%2FWeb%2FCSS%2Fdirection',
              kind: 'link',
              label: 'MDN: direction',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://medium.com/r/?url=https%3A%2F%2Fdeveloper.mozilla.org%2Fen-US%2Fdocs%2FWeb%2FCSS%2Fwriting-mode',
              kind: 'link',
              label: 'MDN: writing-mode',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2020-12-14',
  keyPoints: [
    'Physical properties follow the screen, and logical ones follow the content.',
    'The direction and writing-mode properties decide where inline and block point.',
    'One set of styles then works for every language, left to right or right to left.',
    'Check browser support first, as not every property has a logical equivalent.',
  ],
  slug: 'css-logical-properties-are-the-future-of-the-web-and-i18n',
  summary:
    'The CSS box model is predicated on physical properties like left, right and top. I never thought it would change, but with CSS Logical Properties, it has.',
  tags: ['css'],
  title: 'CSS Logical Properties Are the Future of the Web & I18N',
} satisfies ArticleContent;
