import organicssLogoTaglineImage from '@portfolio-assets/articles/organicss-mixins-for-writing-logical-css/organicss-logo-tagline.jpg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/organicss-style.md` (0ab96aa). */
export const organicssMixinsForWritingLogicalCss = {
  body: [
    {
      image: {
        alt: 'OrganiCSS - Logical CSS. Naturally.',
        src: organicssLogoTaglineImage,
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
          href: 'https://www.organicss.style',
          kind: 'link',
          label: 'OrganiCSS',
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
      text: 'OrganiCSS',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: '🚀 ',
        },
        {
          href: 'https://github.com/organicss/organicss',
          kind: 'link',
          label: 'View OrganiCSS on GitHub',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'OrganiCSS is a collection of mixins for writing logical CSS in different pre-processors and libraries.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What started as a collection of mixins for just Styled Component, is now a collection of mixins for SCSS, Stylus, Less and Emotion.',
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
          text: 'OrganiCSS - Styled Components',
        },
      ],
    },
    {
      code: `import { Margin, Padding } from '@organicss/styled-components';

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
          text: 'OrganiCSS - SCSS',
        },
      ],
    },
    {
      code: `@import '../node_modules/@organicss/scss';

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
            text: 'An added benefit when using OrganiCSS - Styled Components or Emotion is the TypeScript autocompletion of properties and values.',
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
      text: 'OrganiCSS Scope',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There were a couple key goals when creating the OrganiCSS library:',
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
              text: 'Support all logical properties and values described at ',
            },
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Logical_Properties',
              kind: 'link',
              label: 'MDN: CSS Logical Properties and Values',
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
          text: 'Because of the support for CSS-in-JS libraries, the API conventions were generally pegged to this environment, as the outlier.',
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
      code: `// Styled Components, Emotion, Stylus
blockSize, inlineEnd

// SCSS
$blockSize, $inlineEnd

// Less
@blockSize, @inlineEnd`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Logical Property Support',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As mentioned, a goal was to support all the logical properties and values according to MDN. A full, updated list of that support can be found at ',
        },
        {
          href: 'https://www.organicss.style',
          kind: 'link',
          label: 'organics.style',
        },
        {
          kind: 'text',
          text: '. Each property is grouped into a category, ',
        },
        {
          kind: 'code',
          text: 'border',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'borderRadius',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'layout',
        },
        {
          kind: 'text',
          text: ', ',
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
          text: 'padding',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'position',
        },
        {
          kind: 'text',
          text: ', and that category becomes an OrganiCSS mixin.',
        },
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
              href: 'https://www.organicss.style',
              kind: 'link',
              label: 'OrganiCSS',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://github.com/organicss',
              kind: 'link',
              label: 'OrganiCSS on Github',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2022-07-13',
  slug: 'organicss-mixins-for-writing-logical-css',
  summary:
    'OrganiCSS is a collection of mixins to support writing progressively enhanced logical CSS in many different flavors.',
  title: 'OrganiCSS: Mixins for Writing Logical CSS',
} satisfies ArticleContent;
