import browserSupportImage from '@portfolio-assets/articles/fluid-typography-with-css-clamp-is-my-new-favorite-thing/browser-support.png';
import siteDemo1Image from '@portfolio-assets/articles/fluid-typography-with-css-clamp-is-my-new-favorite-thing/site-demo-1.jpeg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/fluid-typography-with-css-clamp-is-my-new-favorite-thing.md` (0ab96aa). */
export const fluidTypographyWithCssClampIsMyNewFavoriteThing = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'According to Twitter, which is definitely an accurate representation of real life, I’m in the extreme minority of developers who actually enjoy CSS. I got into development (',
        },
        {
          kind: 'emphasis',
          text: 'all those years ago',
        },
        {
          kind: 'text',
          text: ') by way of design and as a designer first, working in CSS unlocked so much creative potential.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As the web shifted into a more fluid experience (',
        },
        {
          kind: 'emphasis',
          text: 'all those years ago',
        },
        {
          kind: 'text',
          text: '), things like Flexbox and Grid blew my mind with their incredible potential for responsive design. And on a smaller scale, this little CSS function has done the same thing recently.',
        },
      ],
    },
    {
      kind: 'divider',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'CSS Clamp()',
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
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' function seems small but wields incredible power by clamping a value between an upper and lower range. Think ',
        },
        {
          kind: 'code',
          text: 'minmax()',
        },
        {
          kind: 'text',
          text: ' but for more than rows and columns.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The first place I found the value of ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' was font sizes.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Fluid typography can get a bit complicated for me. Running various calculations around a viewport size had me feeling both uncertain and imprecise because the code didn’t tell me what size the font would ',
        },
        {
          kind: 'emphasis',
          text: 'actually',
        },
        {
          kind: 'text',
          text: ' be. And I couldn’t always account for display extremes.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' provides that same fluidity with better control and readability.',
        },
      ],
    },
    {
      code: `h1 {
    font-size: clamp(1.75rem, 3vw, 2.1rem);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s break down what this function does.',
        },
      ],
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
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' functions takes three values:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'A minimum value',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'A preferred value',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'A maximum value',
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
          text: 'With those values in mind, you can see the code snippet above defines the minimum size as ',
        },
        {
          kind: 'code',
          text: '1.75rem',
        },
        {
          kind: 'text',
          text: ' and the maximum size as ',
        },
        {
          kind: 'code',
          text: '2.1rem',
        },
        {
          kind: 'text',
          text: '. In my designs from mobile on up, I don’t want my ',
        },
        {
          kind: 'code',
          text: 'h1',
        },
        {
          kind: 'text',
          text: ' font to ever fall outside of that range.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The fluidity comes into play by setting the middle value, the preferred size, to a dynamic value. I like to use ',
        },
        {
          kind: 'code',
          text: 'vw',
        },
        {
          kind: 'text',
          text: ' units that allow the font to scale with the size of the display but stay within the range of ',
        },
        {
          kind: 'code',
          text: '1.75rem',
        },
        {
          kind: 'text',
          text: ' to ',
        },
        {
          kind: 'code',
          text: '2.1rem',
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
          text: 'With the ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' values defined, I tested the ',
        },
        {
          kind: 'code',
          text: 'h1',
        },
        {
          kind: 'text',
          text: ' element by dragging my browser smaller and larger and watched as the font size scaled smoothly within its range.',
        },
      ],
    },
    {
      image: {
        alt: 'Demonstrating fluid typography with CSS clamp()',
        src: siteDemo1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Admittedly, it’s a small size range but I now feel more in control of how text will behave in my projects.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But while we’re at it, why stop at text? I’ve found several other uses for ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' such as border sizes, padding values, and even element widths. Maybe a bit overboard but development should be fun and this little function brought the fun in spades.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Browser Support (Looking at you, Safari!)',
    },
    {
      changeId: 'safari-support',
      kind: 'note',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Nothing good is easy and when I tested my site in Safari, I was reminded of that when everything appeared janky.',
        },
      ],
    },
    {
      image: {
        alt: 'Support for the clamp() function from caniuse.com',
        src: browserSupportImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Some browsers are yet to support ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' but luckily, there are two other small, clutch functions– ',
        },
        {
          kind: 'code',
          text: 'min()',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'max()',
        },
        {
          kind: 'text',
          text: ' we can use. When put together, they can provide similar functionality to ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' but also play nicely with additional browsers.',
        },
      ],
    },
    {
      code: `h1 {
    font-size: clamp(1.75rem, 3vw, 2.1rem);

    @supports not (font-size: clamp(1.75rem, 3vw, 2.1rem)) {
        font-size: min(max(1.75rem, 3vw), 2.1rem);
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
          text: 'From the code snippet you can see that when combined, ',
        },
        {
          kind: 'code',
          text: 'min()',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'max()',
        },
        {
          kind: 'text',
          text: ' behave very similarly to ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' but where ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' is available, I prefer it.',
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
          text: 'Sure, you could argue this article should be titled ',
        },
        {
          kind: 'emphasis',
          text: 'Fluid Typography with CSS min() & max() is My New Favorite Thing.',
        },
        {
          kind: 'text',
          text: ' That’s fair. But I came across ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' first, so it feels more like the feature while ',
        },
        {
          kind: 'code',
          text: 'min()',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'max()',
        },
        {
          kind: 'text',
          text: ' feel more like the fallback. I do prefer the readability of ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' though, and prefer writing only one function to nesting two together.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Preferences aside, I’m happy to feel more in control of fluid typography now and I have ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' to thank.',
        },
      ],
    },
  ],
  date: '2020-05-03',
  keyPoints: [
    'The clamp() function takes a minimum, a preferred and a maximum value.',
    'A viewport unit in the middle makes type scale without a media query.',
    'Where clamp() isn’t supported, min() and max() together do the same.',
    'It works for more than type, such as padding, borders and widths.',
  ],
  slug: 'fluid-typography-with-css-clamp-is-my-new-favorite-thing',
  summary:
    'Flexbox and Grid offer incredible potential for responsive design, and this little CSS function does the same.',
  tags: ['css'],
  title: 'Fluid Typography with CSS Clamp() Is My New Favorite Thing',
  updates: [
    {
      changes: [
        {
          id: 'safari-support',
          // Daniel's own update, so it has no source (article C6)
          sources: [],
          text: [
            [
              {
                kind: 'text',
                text: 'Browser support has expanded and standardized since originally writing this article to include more recent versions of Safari. The remainder of this section, though, is still written based on the lack of Safari support.',
              },
            ],
          ],
          title: 'Safari supports clamp()',
        },
      ],
      date: '2021-03-21',
      isSignificant: false,
      summary:
        'Browser support for clamp() has expanded to include more recent versions of Safari.',
    },
  ],
} satisfies ArticleContent;
