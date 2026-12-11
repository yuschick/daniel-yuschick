import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/getting-dynamic-with-css-variables-and-media-queries.md` (0ab96aa). */
export const gettingDynamicWithCssVariablesAndMediaQueries = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I have clung with all but a death grip to my years-long love and use of Sass. But with rapidly advancing browser capabilities, React, and ',
        },
        {
          href: 'https://postcss.org/',
          kind: 'link',
          label: 'PostCSS',
        },
        {
          kind: 'text',
          text: ', I find my grip loosening almost completely as I welcome the use of traditional CSS with open arms all over again.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'One of my biggest crutches in Sass was the use of variables. I often had my separate ',
        },
        {
          kind: 'code',
          text: '_variables.scss',
        },
        {
          kind: 'text',
          text: ' partial containing colours, fonts, and even spacing values for consistency across stylesheets and, ultimately, projects. Not until recently have I begun using CSS variables heavily. And with this use came a realisation; CSS variables contain a greater capacity for dynamic, responsive styles than ever before.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this article I want to go over my personal ah-ha moment when working with CSS variables.',
        },
      ],
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A common habit of mine when dealing with form fields is to set many input types to have a responsive width but cap their maximum width. For example:',
        },
      ],
    },
    {
      code: `input[type='text'] {
    max-width: 250px;
    width: 100%;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "In this very basic example, I am able to achieve flexible input fields while still retaining a level of control over the ultimate appearance and layout. However, on my recent project spanning numerous forms, developers, and a small mountain's worth of stylesheets, I have found benefit in extracting that ",
        },
        {
          kind: 'code',
          text: 'max-width',
        },
        {
          kind: 'text',
          text: ' value out to a variable and setting it on the ',
        },
        {
          kind: 'code',
          text: ':root',
        },
        {
          kind: 'text',
          text: ' scope of the project.',
        },
      ],
    },
    {
      code: `:root {
    --max-input-width: 250px;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'My original style is then updated as follows:',
        },
      ],
    },
    {
      code: `input[type='text'] {
    max-width: var(--max-input-width);
    width: 100%;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This allows me to keep input fields contained nicely on smaller screens but as the app scales up, the open space caused by this width limitation becomes glaring. I haphazardly (',
        },
        {
          kind: 'emphasis',
          text: 'and shamefully',
        },
        {
          kind: 'text',
          text: ') tried solving this by creating an additional variable and writing @media queries.',
        },
      ],
    },
    {
      code: `:root {
    --max-input-width: 250px;
    --max-input-width-lg: 500px;
}

@media screen and (min-width: 750px) {
    input[type='text'] {
        max-width: var(--max-input-width-lg);
    }
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Looking back on that now, I feel silly. So let's look at a cleaner solution that utilises the dynamism of CSS variables.",
        },
      ],
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Unlike Sass variables which are converted at the time of compilation, CSS variables are 'living' values that can change with their environment. This means that a variable's value can update based on ",
        },
        {
          kind: 'code',
          text: '@media',
        },
        {
          kind: 'text',
          text: ' queries and that new value will apply throughout the project wherever it is being used.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "So let's return to my ",
        },
        {
          kind: 'code',
          text: 'variables.css',
        },
        {
          kind: 'text',
          text: ' stylesheet and see how we can put this all together.',
        },
      ],
    },
    {
      code: `:root {
    --max-input-width: 250px;
}

@media screen and (min-width: 750px) {
    :root {
        --max-input-width: 500px;
    }
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, as I scale my app between various breakpoints (',
        },
        {
          kind: 'emphasis',
          text: "because that's exactly what casual, everyday users do",
        },
        {
          kind: 'text',
          text: ') my ',
        },
        {
          kind: 'code',
          text: ':root',
        },
        {
          kind: 'text',
          text: '-scoped variables update and cascade down with their latest value.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I have found this practice beneficial for other elements as well such as',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Container widths that should max and then centre',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Headline sizes',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Background image versions',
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
          kind: 'text',
          text: 'Considering that variable values can be updated based on any ',
        },
        {
          kind: 'code',
          text: '@media',
        },
        {
          kind: 'text',
          text: " query type, there is tremendous potential to offload a lot of additional styles into dynamic variables. Notably, this makes me think about ways of handling the 'notch' on the latest iPhone.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "So Sass, if you're reading, just know it's not you. I mean, it's not me either but I think it's time I truly embrace the next chapter of my life without you.",
        },
      ],
    },
  ],
  date: '2017-10-10',
  slug: 'getting-dynamic-with-css-variables-and-media-queries',
  summary:
    "I have clung to my years-long love of Sass. But with rapidly advancing browser capabilities, React and PostCSS, I'm welcoming traditional CSS with open arms all over again.",
  title: 'Getting Dynamic with CSS Variables & Media Queries',
} satisfies ArticleContent;
