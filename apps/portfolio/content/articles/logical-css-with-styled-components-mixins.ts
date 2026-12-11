import giphyImage from '@portfolio-assets/articles/logical-css-with-styled-components-mixins/giphy.gif';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/logical-css-with-styled-components-mixins.md` (0ab96aa). */
export const logicalCssWithStyledComponentsMixins = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Sometimes it feels masochistic to be a frontend developer. I regularly come across articles or tweets with new features that will improve my day-to-day workflow or solve a cumbersome, but consistent, problem and I get excited. I just can't help it. I let my mind celebrate in the streets of all the different uses cases I can imagine.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Then I review the browser support and immediately my proverbial parade is doused in the rain that is reality.',
        },
      ],
    },
    {
      image: {
        alt: 'Stitch, from the animated movie Lilo and Stitch, cries in the rain.',
        src: giphyImage,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The Lure of Logical CSS',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'My dead little heart fluttered to life when I learned of the evolution to Logical CSS. I experimented with the new properties and, ultimately, wrote a post of my own about the topic. In that post, ',
        },
        {
          href: 'https://dev.to/yuschick/css-logical-properties-are-the-future-of-the-web-i18n-11i1',
          kind: 'link',
          label: 'Logical CSS is the Future of the Web and I18n',
        },
        {
          kind: 'text',
          text: ', I included code snippets to help others get started with the new concepts today.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, as I started using those snippets myself, leveraging ',
        },
        {
          kind: 'code',
          text: '@supports',
        },
        {
          kind: 'text',
          text: ' queries everywhere for physical CSS fallbacks, I learned three things very quickly.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '1.',
        },
        {
          kind: 'text',
          text: ' This approach quickly bloated the styles and became difficult to read and work with',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '2.',
        },
        {
          kind: 'text',
          text: " Relying on multiple developers with varying understandings of CSS to make the switch wasn't smooth or positive for anybody",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '3.',
        },
        {
          kind: 'text',
          text: ' When fallbacks are no longer needed, a ton of files will need to be edited, each increasing the risk of regressions',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I've spent years now working in stacks built around React and Styled Components where the name of the game is componentization to reduce duplication and centralize logic. How could I leverage these fundamentals to address the major drawbacks of trying to use logical CSS today?",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Mixins with Styled Components',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "If you also come from a SASS (or LESS) background, the concept of mixins probably isn't new. Essentially, a mixin is a block of styles that can be seen like a component in the sense that:",
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'A set of styles are written as a standalone block',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Those styles can be imported and used many times',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'The set can support props to dynamically alter values throughout lifecycles',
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
          text: "While Styled Components doesn't have anything out of the box for mixins, ",
        },
        {
          kind: 'emphasis',
          text: 'per se',
        },
        {
          kind: 'text',
          text: ', we can use it to achieve exactly what we need.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "First, let's look at a set of styles I found myself repeating over, and over again.",
        },
      ],
    },
    {
      code: `const SomeComponent = styled.div\`
  inline-size: 100%;
  max-inline-size: 50rem;

  @supports not (inline-size: 100%) {
    max-width. 50rem;
    width: 100%;
  }
\`;`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As you may be able to imagine, writing logical CSS first with the various ',
        },
        {
          kind: 'code',
          text: '@supports',
        },
        {
          kind: 'text',
          text: ' queries after can quickly balloon into a mess.',
        },
      ],
    },
    {
      code: `const SomeComponent = styled.div\`
  border-block-start: 1px solid orange;
  block-size: 15rem;
  inline-size: 100%;
  margin-inline: auto;
  max-inline-size: 50rem;

  @supports not (inline-size: 100%) {
    max-width. 50rem;
    width: 100%;
  }

  @supports not (border-block-start: 1px solid orange) {
    border-top: 1px solid orange;
  }

  @supports not (block-size: 15rem) {
    height: 15rem;
  }

  @supports not (margin-inline: auto) {
    margin: 0 auto;
  }
\`;`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "And just like that, we have an amalgamation of 🤮🤮🤮. It's not quick to write, nor easy to keep consistent across a codebase, and not much fun to read again later. But I kept doing it, convinced it was the way to go.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Fool me once, shame on you. Fool me a bunch of times over a few-week period, and, I don't know, fire me?",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But eventually, the connections started to spark and the idea finally formed.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Mixins',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If I could extract this repeated and cumbersome work out into a dynamic block, I could achieve cleaner working code, and easier consistency across developers.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Mixins.js',
        },
      ],
    },
    {
      code: `import { css } from 'styled-components´;

export const Size = ({ height, maxHeight, maxWidth, width }) => css\`
  block-size: \${height};
  inline-size: \${width};
  max-block-size: \${maxHeight};
  max-inline-size: \${maxWidth};

  @supports not (block-size: \${height}) {
    height: \${height};
    maxHeight: \${maxHeight};
  }

  @supports not (inline-size: \${width}) {
    max-width. \${maxWidth};
    width: \${width};
  }
\`;`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Component.js',
        },
      ],
    },
    {
      code: `import { Size } from 'Mixins';

const SomeComponent = styled.div\`
  \${Size({ height: '15rem', maxWidth: '50rem', width: '100%' });
\`;`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, by using the ',
        },
        {
          kind: 'code',
          text: 'Size',
        },
        {
          kind: 'text',
          text: " mixin, I'm able to render a block of logical CSS with physical fallbacks while keeping my working styles much cleaner and with a more familiar terminology.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The Mixins',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's break down what's happening with our ",
        },
        {
          kind: 'code',
          text: 'Size',
        },
        {
          kind: 'text',
          text: ' mixin.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'First, we import the ',
        },
        {
          kind: 'code',
          text: 'css',
        },
        {
          kind: 'text',
          text: ' helper function from Styled Components. By wrapping our styles in this, we can ensure they receive potential vendor prefixes and other Styled Components magic.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Next, we create a function called ',
        },
        {
          kind: 'code',
          text: 'Size',
        },
        {
          kind: 'text',
          text: " that accepts an object of defined, but optional, values. If a value isn't provided, that style is merely skipped during build, thus ensuring our rendered styles are no less clean.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Lastly, in our component file, we import the function, and call it from within our styled ',
        },
        {
          kind: 'code',
          text: 'div',
        },
        {
          kind: 'text',
          text: '. We pass in only the sizes we need, with the property names we already know ',
        },
        {
          kind: 'emphasis',
          text: '(and which also happen to be shorter and more conducive to key/value pairs)',
        },
        {
          kind: 'text',
          text: ' and as a result, have a cleaner set of styles with all the functionality we desire.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Looking Back',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's revisit the original issues with writing logical CSS now and see if, and how, our ",
        },
        {
          kind: 'code',
          text: 'Size',
        },
        {
          kind: 'text',
          text: ' mixin addresses them.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '1.',
        },
        {
          kind: 'text',
          text: " By using the mixin, we now have a single function call in place of the multiple lines of styles previously written. Code readability is somewhat subjective, but for me, that's a major win.1",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With this mixin, my styled ',
        },
        {
          kind: 'code',
          text: 'div',
        },
        {
          kind: 'text',
          text: ' is now quicker to write, easier to read, and, getting into our second point, easier for others to incorporate.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '2.',
        },
        {
          kind: 'text',
          text: ' At the time of writing this in March 2021, not every frontend developer I know is aware of logical CSS. ',
        },
        {
          kind: 'strong',
          text: "That's okay",
        },
        {
          kind: 'text',
          text: ". But with this mixin, they don't really have to be. Sure, it's valuable to demonstrate the shift, but with a single function using familiar terminology, this is a much lower bar of entry than relearning the entire box model.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '3.',
        },
        {
          kind: 'text',
          text: " Lastly, that brings us to the eventual world we'll all live in one day, one where logical CSS is the standard and broadly supported everywhere. With this mixin acting as the single source of truth, if we want to delete the fallback, we do it in one place and give ourselves the rest of the day to, I don't know, ride hoverboards with our robot friends, or something.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "But we're not done yet. We can go further.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Way further.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Styles with Type Checking',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A primary goal of mine when it comes to styling, theming, and optimizations of this nature is to minimize the work it takes to go from design to code.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Design tools provide values in px, but the frontend assigns rem values to arbitrary t-shirt sizes. 🤯',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'My goal is to be able to look at InVision, see a ',
        },
        {
          kind: 'code',
          text: 'padding',
        },
        {
          kind: 'text',
          text: ' of ',
        },
        {
          kind: 'code',
          text: '16px',
        },
        {
          kind: 'text',
          text: ' and be able to write my styles using only that piece of information without having to cross check and reference multiple files.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "So let's take a look at the ",
        },
        {
          kind: 'code',
          text: 'Size',
        },
        {
          kind: 'text',
          text: ' mixin again, but now with type checking.',
        },
      ],
    },
    {
      code: `interface SizeProps {
    height?: string;
    maxHeight?: string;
    maxWidth?: string;
    width?: string;
}

export const Size = ({ height, maxHeight, maxWidth, width }: SizeProps) => css\` ... \`;`,
      kind: 'code',
      language: 'ts',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, when I use this mixin later, I can take the numeric pixel value, convert it to ',
        },
        {
          kind: 'code',
          text: 'rem',
        },
        {
          kind: 'text',
          text: ' units ',
        },
        {
          kind: 'emphasis',
          text: '(using a helper function which accepts a number and returns a rem string)',
        },
        {
          kind: 'text',
          text: ' and have my logical CSS styles written with nothing more than what the designs had given me.',
        },
      ],
    },
    {
      code: `import { pxToRem } from 'utils/theme';

const SomeComponent = styled.div\`
  \${Size({ width: pxToRem(500) });
\`;`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Bonus: Feel free to extend the type checking to exclude any strings containing ',
          },
          {
            kind: 'code',
            text: 'px',
          },
          {
            kind: 'text',
            text: ". Or only accept the relative units you'd like to support.",
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, we have our handy dandy mixin, with super fancy type checking, and all is well in the world.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'All. The. Mixins.',
    },
    {
      image: {
        alt: 'Homer Simpson at a fair asking a cook "can you make it all in one thing and fry it?"',
        src: giphyImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "If you're familiar with logical CSS, you know that there are quite a few properties other than ",
        },
        {
          kind: 'code',
          text: 'block-size',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'inline-size',
        },
        {
          kind: 'text',
          text: ' that are being rolled out. Properties like ',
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
          text: ' and even ',
        },
        {
          kind: 'code',
          text: 'border',
        },
        {
          kind: 'text',
          text: ' have their new logical variations.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "So why wait? Here's a ",
        },
        {
          href: 'https://gist.github.com/yuschick/fce07ec3914cf87b9f6502e0d7cde808',
          kind: 'link',
          label: 'Gist',
        },
        {
          kind: 'text',
          text: ' containing mixins for Border, BorderRadius, Margin, Padding, Position, and Size.',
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
          text: 'No matter how much you may love being a developer, you typically want to write less code. Not more. This is usually what drives all these new technologies we get so excited over.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "By creating these mixins with Styled Components to enable writing consistent logical CSS in projects now, I feel like I'm getting both – less code with more features.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'And masochistic or not, there will always be rain. Just find ways to keep dancing in it.',
        },
      ],
    },
    {
      image: {
        alt: 'Kamala Harris dancing in the rain under a blue umbrella.',
        src: giphyImage,
      },
      kind: 'image',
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
              href: 'https://gist.github.com/yuschick/fce07ec3914cf87b9f6502e0d7cde808',
              kind: 'link',
              label: 'Mixins Gist',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://dev.to/yuschick/css-logical-properties-are-the-future-of-the-web-i18n-11i1',
              kind: 'link',
              label: 'Logical CSS is the Future of the Web and I18n',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2021-03-27',
  slug: 'logical-css-with-styled-components-mixins',
  summary:
    'Sometimes it feels masochistic to be a frontend developer. New features promise to improve my workflow, but browser support holds them back. Mixins close the gap for logical CSS.',
  title: 'Logical CSS with Styled Components Mixins',
} satisfies ArticleContent;
