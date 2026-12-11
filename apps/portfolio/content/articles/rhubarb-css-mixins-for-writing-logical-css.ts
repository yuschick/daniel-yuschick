import logoRhubarbCssDefaultImage from '@portfolio-assets/articles/rhubarb-css-mixins-for-writing-logical-css/logo-rhubarb-css-default.png';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/rhubarb-css-mixins-for-writing-logical-css.md` (0ab96aa). */
export const rhubarbCssMixinsForWritingLogicalCss = {
  body: [
    {
      image: {
        alt: 'Rhubarb CSS jam jar logo',
        src: logoRhubarbCssDefaultImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'At the end of 2020, I wrote about how ',
        },
        {
          href: 'https://www.danyuschick.com/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/',
          kind: 'link',
          label: 'CSS Logical Properties Are the Future of the Web & I18N',
        },
        {
          kind: 'text',
          text: ". Since then, I've used and advocated for the new properties heavily as I see them as the next huge step toward creating truly fluid and inclusive UIs.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "However, browser support requirements for the products I was working on didn't always align with browser support for logical properties. So I started writing and re-using various mixins to allow the gradual use of logical CSS through progressive enhancement with physical box model fallbacks when needed.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I'd first written the mixins for Styled Components. Later, I needed to convert those same mixins into a SCSS project. And it was here that ",
        },
        {
          href: 'https://github.com/rhubarb-css',
          kind: 'link',
          label: 'Rhubarb CSS',
        },
        {
          kind: 'text',
          text: ' was born.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Rhubarb CSS',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: '🚀 ',
        },
        {
          href: 'https://github.com/rhubarb-css',
          kind: 'link',
          label: 'View Rhubarb CSS on GitHub',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Rhubarb CSS is a collection of mixins to support writing progressively-enhanced logical CSS in many different flavors.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What started as a collection of mixins for just ',
        },
        {
          href: 'https://github.com/rhubarb-css/rhubarb-styled-components',
          kind: 'link',
          label: 'Styled Components',
        },
        {
          kind: 'text',
          text: ', is now a collection of mixins for ',
        },
        {
          href: 'https://github.com/rhubarb-css/rhubarb-scss',
          kind: 'link',
          label: 'SCSS',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          href: 'https://github.com/rhubarb-css/rhubarb-stylus',
          kind: 'link',
          label: 'Stylus',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          href: 'https://github.com/rhubarb-css/rhubarb-less',
          kind: 'link',
          label: 'Less',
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
          text: 'So what exactly do these mixins do?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Rhubarb Styled Components',
        },
      ],
    },
    {
      code: `import { Margin, Padding } from '@rhubarb-css/styled-components';

const Container = styled.section\`
    \${Margin({ inline: 'auto' })};
    \${Padding({ block: 'var(--custom-property-value)' })};
\`;`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Rhubarb SCSS',
        },
      ],
    },
    {
      code: `@import '../node_modules/@rhubarb-css/scss';

section {
    @include margin($inline: auto);
    @include padding($block: var(--custom-property-value));
}`,
      kind: 'code',
      language: 'scss',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'These examples, would generate the following CSS.',
        },
      ],
    },
    {
      code: `section {
    margin-inline-end: auto;
    margin-inline-block: auto;
    padding-block-end: var(--custom-property-value);
    padding-block-start: var(--custom-property-value);

    @supports not (margin-inline-end: 1rem) {
        margin-left: auto;
        margin-right: auto;
    }

    @supports not (padding-block-end: 1rem) {
        padding-bottom: var(--custom-property-value);
        padding-top: var(--custom-property-value);
    }
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'An added benefit when using Rhubarb Styled Components is the TypeScript autocompletion of properties and values.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "With the compiled CSS, the logical properties are prioritized. In environments where they're not supported, the ",
        },
        {
          kind: 'code',
          text: '@supports',
        },
        {
          kind: 'text',
          text: ' query will be triggered, and the physical-property equivalents are used as fallbacks. Eventually, as browser support catches up and becomes broad enough, the ',
        },
        {
          kind: 'code',
          text: '@supports',
        },
        {
          kind: 'text',
          text: ' query will no longer be needed.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Rhubarb CSS Scope',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There were a couple key goals when creating the Rhubarb CSS library:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Keep APIs consistent across projects',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Support all logical properties with direct physical fallbacks',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: true,
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Mixin APIs',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Because of the support for Styled Components, the API conventions were generally pegged to this environment, as the outlier.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'All property keys follow a camelCase naming convention, with any processor-specific leading character, such as ',
        },
        {
          kind: 'code',
          text: '$',
        },
        {
          kind: 'text',
          text: ' for SCSS and ',
        },
        {
          kind: 'code',
          text: '@',
        },
        {
          kind: 'text',
          text: ' for Less.',
        },
      ],
    },
    {
      code: `// Styled Components
blockSize

// SCSS
$blockSize

// Less
@blockSize

// Stylus
blockSize`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Logical Property Support (v1.0.0)',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Here is a list of logical property support and their fallback properties.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'Border',
    },
    {
      head: [
        [
          {
            kind: 'text',
            text: 'Prop',
          },
        ],
        [
          {
            kind: 'text',
            text: 'CSS Property (',
          },
          {
            kind: 'emphasis',
            text: 'Fallback',
          },
          {
            kind: 'text',
            text: ')',
          },
        ],
      ],
      kind: 'table',
      rows: [
        [
          [
            {
              kind: 'text',
              text: 'border',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'borderColor',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-color',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'borderStyle',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-style',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'borderWidth',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-width',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'block',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'border-top/bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockColor',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-start/end-color (',
            },
            {
              kind: 'emphasis',
              text: 'border-top/bottom-color',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockStyle',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-start/end-style (',
            },
            {
              kind: 'emphasis',
              text: 'border-top/bottom-style',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockWidth',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-start/end-width (',
            },
            {
              kind: 'emphasis',
              text: 'border-top/bottom-width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-end (',
            },
            {
              kind: 'emphasis',
              text: 'border-bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockEndColor',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-end-color (',
            },
            {
              kind: 'emphasis',
              text: 'border-bottom-color',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockEndStyle',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-end-style (',
            },
            {
              kind: 'emphasis',
              text: 'border-bottom-style',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockEndWidth',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-end-width (',
            },
            {
              kind: 'emphasis',
              text: 'border-bottom-width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-start (',
            },
            {
              kind: 'emphasis',
              text: 'border-top',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockStartColor',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-start-color (',
            },
            {
              kind: 'emphasis',
              text: 'border-top-color',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockStartStyle',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-start-style (',
            },
            {
              kind: 'emphasis',
              text: 'border-top-style',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockStartWidth',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-block-start-width (',
            },
            {
              kind: 'emphasis',
              text: 'border-top-width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inline',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'border-left/right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineColor',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-start/end-color (',
            },
            {
              kind: 'emphasis',
              text: 'border-left/right-color',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineStyle',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-start/end-style (',
            },
            {
              kind: 'emphasis',
              text: 'border-left/right-style',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineWidth',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-start/end-width (',
            },
            {
              kind: 'emphasis',
              text: 'border-left/right-width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-end (',
            },
            {
              kind: 'emphasis',
              text: 'border-right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineEndColor',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-end-color (',
            },
            {
              kind: 'emphasis',
              text: 'border-right-color',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineEndStyle',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-end-style (',
            },
            {
              kind: 'emphasis',
              text: 'border-right-style',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineEndWidth',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-end-width (',
            },
            {
              kind: 'emphasis',
              text: 'border-right-width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-start (',
            },
            {
              kind: 'emphasis',
              text: 'border-left',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineStartColor',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-start-color (',
            },
            {
              kind: 'emphasis',
              text: 'border-left-color',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineStartStyle',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-start-style (',
            },
            {
              kind: 'emphasis',
              text: 'border-left-style',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineStartWidth',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-inline-start-width (',
            },
            {
              kind: 'emphasis',
              text: 'border-left-width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'Border Radius',
    },
    {
      head: [
        [
          {
            kind: 'text',
            text: 'Prop',
          },
        ],
        [
          {
            kind: 'text',
            text: 'CSS Property (',
          },
          {
            kind: 'emphasis',
            text: 'Fallback',
          },
          {
            kind: 'text',
            text: ')',
          },
        ],
      ],
      kind: 'table',
      rows: [
        [
          [
            {
              kind: 'text',
              text: 'bottomLeft',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-end-start-radius (',
            },
            {
              kind: 'emphasis',
              text: 'border-bottom-left-radius',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'bottomRight',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-end-end-radius (',
            },
            {
              kind: 'emphasis',
              text: 'border-bottom-right-radius',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'radius',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-radius',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'topLeft',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-start-start-radius (',
            },
            {
              kind: 'emphasis',
              text: 'border-top-left-radius',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'topRight',
            },
          ],
          [
            {
              kind: 'text',
              text: 'border-start-end-radius (',
            },
            {
              kind: 'emphasis',
              text: 'border-top-right-radius',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'Layout',
    },
    {
      head: [
        [
          {
            kind: 'text',
            text: 'Prop',
          },
        ],
        [
          {
            kind: 'text',
            text: 'CSS Property (',
          },
          {
            kind: 'emphasis',
            text: 'Fallback',
          },
          {
            kind: 'text',
            text: ')',
          },
        ],
      ],
      kind: 'table',
      rows: [
        [
          [
            {
              kind: 'text',
              text: 'blockSize',
            },
          ],
          [
            {
              kind: 'text',
              text: 'block-size (',
            },
            {
              kind: 'emphasis',
              text: 'height',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'captionSide',
            },
          ],
          [
            {
              kind: 'text',
              text: 'caption-side',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'clear',
            },
          ],
          [
            {
              kind: 'text',
              text: 'clear',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'maxBlockSize',
            },
          ],
          [
            {
              kind: 'text',
              text: 'max-block-size (',
            },
            {
              kind: 'emphasis',
              text: 'max-height',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'minBlockSize',
            },
          ],
          [
            {
              kind: 'text',
              text: 'min-block-size (',
            },
            {
              kind: 'emphasis',
              text: 'min-height',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineSize',
            },
          ],
          [
            {
              kind: 'text',
              text: 'inline-size (',
            },
            {
              kind: 'emphasis',
              text: 'width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'maxInlineSize',
            },
          ],
          [
            {
              kind: 'text',
              text: 'max-inline-size (',
            },
            {
              kind: 'emphasis',
              text: 'max-width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'minInlineSize',
            },
          ],
          [
            {
              kind: 'text',
              text: 'min-inline-size (',
            },
            {
              kind: 'emphasis',
              text: 'min-width',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'overflow',
            },
          ],
          [
            {
              kind: 'text',
              text: 'overflow',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'overflowBlock',
            },
          ],
          [
            {
              kind: 'text',
              text: 'overflow-block (',
            },
            {
              kind: 'emphasis',
              text: 'overflow-x',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'overflowInline',
            },
          ],
          [
            {
              kind: 'text',
              text: 'overflow-inline (',
            },
            {
              kind: 'emphasis',
              text: 'overflow-y',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'overscrollBehavior',
            },
          ],
          [
            {
              kind: 'text',
              text: 'overscroll-behavior',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'overscrollBehaviorBlock',
            },
          ],
          [
            {
              kind: 'text',
              text: 'overscroll-behavior-block (',
            },
            {
              kind: 'emphasis',
              text: 'overscroll-behavior-x',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'overscrollBehaviorInline',
            },
          ],
          [
            {
              kind: 'text',
              text: 'overscroll-behavior-inline (',
            },
            {
              kind: 'emphasis',
              text: 'overscroll-behavior-y',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'resize',
            },
          ],
          [
            {
              kind: 'text',
              text: 'resize',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'textAlign',
            },
          ],
          [
            {
              kind: 'text',
              text: 'text-align',
            },
          ],
        ],
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'Margin',
    },
    {
      head: [
        [
          {
            kind: 'text',
            text: 'Prop',
          },
        ],
        [
          {
            kind: 'text',
            text: 'CSS Property (',
          },
          {
            kind: 'emphasis',
            text: 'Fallback',
          },
          {
            kind: 'text',
            text: ')',
          },
        ],
      ],
      kind: 'table',
      rows: [
        [
          [
            {
              kind: 'text',
              text: 'block',
            },
          ],
          [
            {
              kind: 'text',
              text: 'margin-block-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'margin-bottom/top',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'margin-block-end (',
            },
            {
              kind: 'emphasis',
              text: 'margin-bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'margin-block-start (',
            },
            {
              kind: 'emphasis',
              text: 'margin-top',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inline',
            },
          ],
          [
            {
              kind: 'text',
              text: 'margin-inline-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'margin-left/right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'margin-inline-end (',
            },
            {
              kind: 'emphasis',
              text: 'margin-right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'margin-inline-start (',
            },
            {
              kind: 'emphasis',
              text: 'margin-left',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'margin',
            },
          ],
          [
            {
              kind: 'text',
              text: 'margin',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scroll',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-margin',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollBlock',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-margin-block-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-margin-top/bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollBlockEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-margin-block-end (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-margin-bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollBlockStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-margin-block-start (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-margin-top',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollInline',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-margin-inline-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-margin-left/right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollInlineEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-margin-inline-end (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-margin-right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollInlineStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-margin-inline-start (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-margin-left',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'Padding',
    },
    {
      head: [
        [
          {
            kind: 'text',
            text: 'Prop',
          },
        ],
        [
          {
            kind: 'text',
            text: 'CSS Property (',
          },
          {
            kind: 'emphasis',
            text: 'Fallback',
          },
          {
            kind: 'text',
            text: ')',
          },
        ],
      ],
      kind: 'table',
      rows: [
        [
          [
            {
              kind: 'text',
              text: 'block',
            },
          ],
          [
            {
              kind: 'text',
              text: 'padding-block-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'padding-top/bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'padding-block-end (',
            },
            {
              kind: 'emphasis',
              text: 'padding-bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'padding-block-start (',
            },
            {
              kind: 'emphasis',
              text: 'padding-top',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inline',
            },
          ],
          [
            {
              kind: 'text',
              text: 'padding-inline-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'padding-left/right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'padding-inline-end (',
            },
            {
              kind: 'emphasis',
              text: 'padding-right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'padding-inline-start (',
            },
            {
              kind: 'emphasis',
              text: 'padding-left',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'padding',
            },
          ],
          [
            {
              kind: 'text',
              text: 'padding',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scroll',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-padding',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollBlock',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-padding-block-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-padding-top/bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollBlockEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-padding-block-end (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-padding-bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollBlockStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-padding-block-start (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-padding-top',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollInline',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-padding-inline-start/end (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-padding-left/right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollInlineEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-padding-inline-end (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-padding-right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'scrollInlineStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'scroll-padding-inline-start (',
            },
            {
              kind: 'emphasis',
              text: 'scroll-padding-left',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'Position',
    },
    {
      head: [
        [
          {
            kind: 'text',
            text: 'Prop',
          },
        ],
        [
          {
            kind: 'text',
            text: 'CSS Property (',
          },
          {
            kind: 'emphasis',
            text: 'Fallback',
          },
          {
            kind: 'text',
            text: ')',
          },
        ],
      ],
      kind: 'table',
      rows: [
        [
          [
            {
              kind: 'text',
              text: 'blockEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'inset-block-end (',
            },
            {
              kind: 'emphasis',
              text: 'bottom',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'blockStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'inset-block-start (top)',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'float',
            },
          ],
          [
            {
              kind: 'text',
              text: 'float',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineEnd',
            },
          ],
          [
            {
              kind: 'text',
              text: 'inset-inline-end (',
            },
            {
              kind: 'emphasis',
              text: 'right',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inlineStart',
            },
          ],
          [
            {
              kind: 'text',
              text: 'inset-inline-start (',
            },
            {
              kind: 'emphasis',
              text: 'left',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
        [
          [
            {
              kind: 'text',
              text: 'inset',
            },
          ],
          [
            {
              kind: 'text',
              text: 'inset (',
            },
            {
              kind: 'emphasis',
              text: 'top/right/bottom/left',
            },
            {
              kind: 'text',
              text: ')',
            },
          ],
        ],
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Wrap Up',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Is there a ',
        },
        {
          kind: 'emphasis',
          text: 'need',
        },
        {
          kind: 'text',
          text: " for this? At least for me there was. So why not? Isn't that the whole point of open source? Hopefully, someone else will find it useful in moving their project toward logical properties.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Either way, I'm quite happy with this.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Resources',
    },
    {
      items: [
        {
          text: [
            {
              href: 'https://github.com/rhubarb-css',
              kind: 'link',
              label: 'Rhubarb CSS on Github',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://github.com/rhubarb-css/rhubarb-styled-components',
              kind: 'link',
              label: 'Rhubarb Styled Components',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://github.com/rhubarb-css/rhubarb-scss',
              kind: 'link',
              label: 'Rhubarb SCSS',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://github.com/rhubarb-css/rhubarb-stylus',
              kind: 'link',
              label: 'Rhubarb Stylus',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://github.com/rhubarb-css/rhubarb-less',
              kind: 'link',
              label: 'Rhubarb Less',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2022-07-04',
  slug: 'rhubarb-css-mixins-for-writing-logical-css',
  summary:
    'Rhubarb CSS is a collection of mixins to support writing progressively enhanced logical CSS in many different flavors.',
  title: 'Rhubarb CSS: Mixins for Writing Logical CSS',
} satisfies ArticleContent;
