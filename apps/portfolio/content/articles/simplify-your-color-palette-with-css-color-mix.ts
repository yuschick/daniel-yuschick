import colorMixDemo1PosterImage from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-1-poster.jpg';
import colorMixDemo2Image from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-2.jpg';
import colorMixDemo3PosterImage from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-3-poster.jpg';
import colorMixDemo4PosterImage from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-4-poster.jpg';
import colorMixDemo5PosterImage from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-5-poster.jpg';
import colorMixDemo6PosterImage from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-6-poster.jpg';
import colorMixDevtoolsSnippetImage from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-devtools-snippet.jpg';
import colorMixSyntax1Image from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-syntax-1.jpg';
import colorMixSyntax2Image from '@portfolio-assets/articles/simplify-your-color-palette-with-css-color-mix/color-mix-syntax-2.jpg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/simplify-your-color-palette-with-css-color-mix.md` (0ab96aa). */
export const simplifyYourColorPaletteWithCssColorMix = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There’s a reason for all the new, experimental color features CSS is introducing. And there’s a reason for all the excitement they’re stirring up.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Colors are hard.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Defining a base color palette can be time-consuming and involve quite a few stakeholders. And that’s not even considering contextual colors, like hover, active and inactive states. Defining these values requires more time, more attention to accessibility and can result in a bloated palette, and an even more bloated set of design tokens.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It can be a lot to juggle 🤹',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While the CSS ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' function may ',
        },
        {
          kind: 'emphasis',
          text: 'only',
        },
        {
          kind: 'text',
          text: ' blend two colors together, could it be used to simplify color palettes and streamline contextual values across themes?',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The CSS Color-Mix() Function',
    },
    { changeId: 'widely-supported', kind: 'note' },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The CSS ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' function is an experimental feature which is currently a part of ',
        },
        {
          href: 'https://www.w3.org/TR/css-color-5/#colorcontrast',
          kind: 'link',
          label: 'Color Module 5',
        },
        {
          kind: 'text',
          text: '. True to its name, the function will accept any two colors, mix them together and return a little color Frankenstein.',
        },
      ],
    },
    {
      image: {
        alt: 'The syntax of color-mix(), annotated: color-mix(in HSL, red 50%, white). Set the resulting color space, HSL. Start with a base color, red. Mix a percentage of the base color, 50%, into a blend color, white.',
        src: colorMixSyntax1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For the sake of this article, let’s define how these arguments will be called using this example.',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'strong',
              text: 'Color Space',
            },
            {
              kind: 'text',
              text: ' would refer to ',
            },
            {
              kind: 'code',
              text: 'HSL',
            },
          ],
        },
        {
          text: [
            {
              kind: 'strong',
              text: 'Base Color',
            },
            {
              kind: 'text',
              text: ' would refer to ',
            },
            {
              kind: 'code',
              text: 'red',
            },
          ],
        },
        {
          text: [
            {
              kind: 'strong',
              text: 'Base Percent',
            },
            {
              kind: 'text',
              text: ' would refer to ',
            },
            {
              kind: 'code',
              text: '50%',
            },
          ],
        },
        {
          text: [
            {
              kind: 'strong',
              text: 'Blend Color',
            },
            {
              kind: 'text',
              text: ' would refer to ',
            },
            {
              kind: 'code',
              text: 'white',
            },
          ],
        },
        {
          text: [
            {
              kind: 'strong',
              text: 'Blend Percent',
            },
            {
              kind: 'text',
              text: ', not shown in this example, will refer to a value covered later',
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
          text: 'There are quite a few moving pieces here, so let’s have a quick interactive visual to simulate the base color, base percent, and blend color.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/rNpQpjJ',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Mix(): Base Color Percentage Demo',
    },
    {
      caption:
        'Results of color-mix blending two colors with different percentages',
      description:
        'A slider changes how much teal is mixed with red. At 0% the result is red, at 100% teal, and in between it passes through magenta, violet and blue.',
      kind: 'video',
      poster: colorMixDemo1PosterImage,
      src: '/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-1.mp4',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Like with any experimental feature, the syntax or features could change before widespread browser adoption. However, the features in Color Module 5 seem stable enough to, at the very least, begin tinkering ourselves.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'At the time of writing, browser support is very limited, as in, all but non-existent. The feature can be toggled behind development flags in both Firefox and ',
        },
        {
          href: 'https://developer.apple.com/safari/technology-preview',
          kind: 'link',
          label: 'Safari Technology Preview',
        },
        {
          kind: 'text',
          text: '. But the web moves fast, and it’s probably worth visiting ',
        },
        {
          href: 'https://caniuse.com/?search=color-mix',
          kind: 'link',
          label: 'Color-Mix() on caniuse',
        },
        {
          kind: 'text',
          text: ' to see the latest (and hopefully greatest) support.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, with the formalities out of the way, grab some dark rum, ginger beer and lime juice, and let’s get mixing.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Throwback Art Class 🎨',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Do you remember learning about the color wheel in art class?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The primary colors anchored the wheel and when blended, they formed the secondary layer. Lastly, blending the secondary layer formed the tertiary colors. The wheel was complete.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Disregarding the lack of a visual wheel here, CSS ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' can be used to create the same effect.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/BaJGRrr',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Mix(): Linear Color Wheel Demo',
    },
    {
      image: {
        alt: 'Result of using color-mix to recreate the a linear color wheel',
        src: colorMixDemo2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Building the linear color wheel was a lot of fun and a great dive into using ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: '. It often helps when experimenting with a new feature to already know what the visual outcome should be.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So how does this work?',
        },
      ],
    },
    {
      code: `/* First: Define the base primary colors */
--primary-1: #ff0;
--primary-2: #f00;
--primary-3: #00f;

/* Next: Mix the primary colors to create the secondary colors */
--secondary-1: color-mix(in srgb, var(--primary-1) 50%, var(--primary-2));
--secondary-2: color-mix(in srgb, var(--primary-2) 50%, var(--primary-3));
--secondary-3: color-mix(in srgb, var(--primary-3) 50%, var(--primary-1));

/* Last: Mix the primary and secondary colors to create the tertiary colors */
--tertiary-1: color-mix(in srgb, var(--primary-1) 50%, var(--secondary-1));
--tertiary-2: color-mix(in srgb, var(--secondary-1) 50%, var(--primary-2));
--tertiary-3: color-mix(in srgb, var(--primary-2) 50%, var(--secondary-2));
--tertiary-4: color-mix(in srgb, var(--secondary-2) 50%, var(--primary-3));
--tertiary-5: color-mix(in srgb, var(--primary-3) 50%, var(--secondary-3));
--tertiary-6: color-mix(in srgb, var(--secondary-3) 50%, var(--primary-1));`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Of course, when I was in art class, there was only one set of paints. So if you wanted yellow, there was only one yellow. Red? There was only one red. Blue? Well, you get the idea.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But the web and CSS offer a much wider selection of colors in the way of ',
        },
        {
          kind: 'emphasis',
          text: '‘color spaces.’',
        },
        {
          kind: 'text',
          text: ' Some of these color spaces may already be familiar, but there were quite a few I hadn’t used before, including ',
        },
        {
          href: 'https://css-tricks.com/new-css-color-features-preview/',
          kind: 'link',
          label: 'four new CSS color features',
        },
        {
          kind: 'text',
          text: ' which are gradually gaining support.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Color spaces can calculate their colors differently from one another. Newer color spaces provide wider palettes with more vivid shades to maximize the latest screen technologies, like ultra-high-definition retina displays. What this means is a single color may appear differently across each color space.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Knowing the CSS ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' function supports using different color spaces, let’s experiment with color spaces by replacing the use of ',
        },
        {
          kind: 'code',
          text: 'srgb',
        },
        {
          kind: 'text',
          text: ' from the previous example, with a custom property to see how the color wheel changes.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/XWVygVM',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Mix(): Color Space Demo',
    },
    {
      caption: 'Using color-mix to toggle the mixture’s color space',
      description:
        'A row of color bars, from yellow through red and blue, changes as each color space is chosen. The in-between colors are dull in sRGB and much brighter in HWB.',
      kind: 'video',
      poster: colorMixDemo3PosterImage,
      src: '/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-3.mp4',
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
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' function isn’t limited to only blending HEX codes either. In fact, it can mix multiple color types at once. The previous example can be modified to use different color types while returning the same results.',
        },
      ],
    },
    {
      code: `/* First: Define the base primary colors */
--primary-1: yellow;
--primary-2: rgb(255, 0, 0);
--primary-3: hsl(240, 100%, 50%);

/* Next: Mix the primary colors to create the secondary colors */
--secondary-1: color-mix(in srgb, var(--primary-1) 50%, var(--primary-2));
--secondary-2: color-mix(in srgb, var(--primary-2) 50%, var(--primary-3));
--secondary-3: color-mix(in srgb, var(--primary-3) 50%, var(--primary-1));`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Mixing n’ Matching',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Recreating childhood art class is fun, but those concepts can be taken further and applied more practically to our adulthood hobbies and careers.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'A lot of time can be spent on defining every color variation and shade, but color-mix() can blend theme values together to fill in those variation gaps.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s take a look at contextual UI colors, like button ',
        },
        {
          kind: 'code',
          text: ':hover',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: ':active',
        },
        {
          kind: 'text',
          text: ' states. A lot of time can be spent defining these values to ensure they’re cohesive with the current theme and accessible. But when themes often include primary dark and light colors already, could these values be mixed to create contextual colors a bit more automatically?',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/OJzaLyx',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Mix(): Contextual Button Demo',
    },
    {
      caption:
        'Using color-mix to blend theme colors to create contextual shades',
      description:
        'Two teal buttons are hovered and pressed in turn. One mixes to a lighter shade and the other to a darker one. A third, inactive button is paler than both.',
      kind: 'video',
      poster: colorMixDemo4PosterImage,
      src: '/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-4.mp4',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While a similar effect could be created with ',
        },
        {
          href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/hwb',
          kind: 'link',
          label: 'the HWB color function',
        },
        {
          kind: 'text',
          text: ' by increasing the button color’s blackness value, sometimes darkening a button isn’t just a matter of mixing in a splash of black. Just ask anybody who’s ever struggled finding the perfect dark mode theme. This is also where ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' stands out from Sass ',
        },
        {
          kind: 'code',
          text: 'darken()',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'lighten()',
        },
        {
          kind: 'text',
          text: ' functions. The ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' function gives greater, granular control of how colors are adjusted and it does no natively to CSS.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By mixing a specific theme value, like ',
        },
        {
          kind: 'code',
          text: '--color-dark-primary',
        },
        {
          kind: 'text',
          text: ' , the pseudo states can be created while remaining visually cohesive with the rest of the theme.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Additionally, a ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' result can be used as the base color in another ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' function. This is done in the demo to define the buttons’ ',
        },
        {
          kind: 'code',
          text: ':active',
        },
        {
          kind: 'text',
          text: ' states relative to their ',
        },
        {
          kind: 'code',
          text: ':hover',
        },
        {
          kind: 'text',
          text: ' state.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'When specifying a base percentage, the blend color is mixed with a percentage that would total 100%. If the base percent is 75%, the blend percent will be 25%.',
          },
        ],
      ],
    },
    {
      code: `:root {
    --color-dark-primary: #dedbd2;
}

button {
    --btn-bg: #087e8b;
    --btn-bg-hover: color-mix(in srgb, var(--btn-bg) 75%, var(--color-dark-primary));
    --btn-bg-active: color-mix(in srgb, var(--btn-bg-hover) 80%, var(--color-dark-primary));

    background: var(--btn-bg);

    &:hover {
        background: var(--btn-bg-hover);
    }

    &:active {
        background: var(--btn-bg-active);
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
          text: 'In this example, the ',
        },
        {
          kind: 'code',
          text: '--btn-bg-hover',
        },
        {
          kind: 'text',
          text: ' value is defined by mixing 75% of ',
        },
        {
          kind: 'code',
          text: '--btn-bg',
        },
        {
          kind: 'text',
          text: ' with ',
        },
        {
          kind: 'code',
          text: '--color-dark-primary',
        },
        {
          kind: 'text',
          text: '. Then, ',
        },
        {
          kind: 'code',
          text: '--btn-bg-active',
        },
        {
          kind: 'text',
          text: ' is set by mixing 80% of ',
        },
        {
          kind: 'code',
          text: '--btn-bg-hover',
        },
        {
          kind: 'text',
          text: ' with ',
        },
        {
          kind: 'code',
          text: '--color-dark-primary',
        },
        {
          kind: 'text',
          text: ' again.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s important to note, when specifying a base percentage, the blend color is mixed with a percentage that would total 100%. If the base percent is 75%, the blend percent will be 25%.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, this becomes a bit complicated when introducing a separate blend percent.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Mixing Mastery with Blend Percents',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As an optional argument for ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ', the blend percent introduces an additional level of mix mastery. In the previous examples without a blend percentage, the blend color would automatically use a value that, when added to the base percent, totaled 100.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If the base percent was 50, the blend percent would be 50. If the base percent was 99, the blend percent would be 1.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, specifying a custom blend percent means the percentage total may not always round out so evenly.',
        },
      ],
    },
    {
      image: {
        alt: 'The syntax of color-mix() with two percentages, annotated: color-mix(in HSL, red 50%, white 50%). It adds a percentage of the blend color, the second 50%.',
        src: colorMixSyntax2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While the ',
        },
        {
          href: 'https://www.w3.org/TR/css-color-5/#color-mix',
          kind: 'link',
          label: 'W3 docs',
        },
        {
          kind: 'text',
          text: ' explain the calculations behind this functionality quite well, the math is a tad beyond my abilities to clearly explain. This is art class after all. But as best as I can put it–',
        },
      ],
    },
    {
      code: '--math-bg: color-mix(in srgb, red 20%, white 60%);',
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this example, the base percent is ',
        },
        {
          kind: 'code',
          text: '20',
        },
        {
          kind: 'text',
          text: ' while the blend percent is ',
        },
        {
          kind: 'code',
          text: '60',
        },
        {
          kind: 'text',
          text: ' creating a total of ',
        },
        {
          kind: 'code',
          text: '80',
        },
        {
          kind: 'text',
          text: '. This gives us, what’s called, an alpha multiplier of ',
        },
        {
          kind: 'code',
          text: '0.8',
        },
        {
          kind: 'text',
          text: ' where ',
        },
        {
          kind: 'code',
          text: '1 = 100',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: '0.8 = 80%',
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
          text: 'To fill in the gaps, the function will multiply the base and blend percentages by this alpha multiplier to scale them up to 100% while remaining relative to their original weights.',
        },
      ],
    },
    {
      code: `20% * 100/80 = 25%
60% * 100/80 = 75%

--math-bg: color-mix(in srgb, red 25%, white 75%);`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the event the base and blend percentages total more than 100, the inverse of this approach would be taken to round down to 100. Again, the math behind the scaling of these values, along with the general mixing calculations is beyond my depth, and for those interested in digging deeper into the technicalities of ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ', I would point to ',
        },
        {
          href: 'https://www.w3.org/TR/css-color-5/#color-mix-with-alpha',
          kind: 'link',
          label: 'the W3 docs',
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
          text: 'However, that mathematical understanding isn’t required for the below demo where both the base and blend percentages can be adjusted to view the result.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/eYyQwKd',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Mix(): Blend Color Percentage Demo',
    },
    {
      caption: 'Using color-mix with base and blend percentages',
      description:
        'Two sliders set the percentages of teal and pink. With little teal the result is dark red, with little pink it’s green, and with both high it’s a yellow green.',
      kind: 'video',
      poster: colorMixDemo5PosterImage,
      src: '/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-5.mp4',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Actin’ Shady with Transparencies',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Colors with transparency add, yet another, level to the ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' function. The concept seemed complicated, but after experimenting, opacities look to mix similarly to the opaque mix percentages.',
        },
      ],
    },
    {
      code: `:root {
    --base-opacity: 50%;
    --blend-opacity: 50%;
    --base-color: rgba(255, 0, 0, var(--base-opacity));
    --blend-color: rgba(0, 0, 255, var(--blend-opacity));
}

#result {
    background: color-mix(in lch, var(--base-color) 50%, var(--blend-color));
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this sample, the base color is red and blend color is blue. In normal circumstances, these colors would mix to create pink. However, each color is defined using ',
        },
        {
          kind: 'code',
          text: 'rgba',
        },
        {
          kind: 'text',
          text: ' and a ',
        },
        {
          kind: 'code',
          text: '50%',
        },
        {
          kind: 'text',
          text: ' opacity.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The result is the expected pink shade, but with an averaged opacity. If the base opacity is ',
        },
        {
          kind: 'code',
          text: '100%',
        },
        {
          kind: 'text',
          text: ' and the blend opacity is ',
        },
        {
          kind: 'code',
          text: '0%',
        },
        {
          kind: 'text',
          text: ', the result opacity will be ',
        },
        {
          kind: 'code',
          text: '50%',
        },
        {
          kind: 'text',
          text: '. But regardless of the result opacity, the 50/50 color mix keeps its consistent pink shade.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/JjMwope',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Mix(): Opacities Demo',
    },
    {
      caption: 'The results of using color-mix with transparent colors',
      description:
        'Two sliders set the opacity of red and blue. The mixed pink square shows more of the stripes behind it as either color gets more transparent, and none when both are at 100%.',
      kind: 'video',
      poster: colorMixDemo6PosterImage,
      src: '/articles/simplify-your-color-palette-with-css-color-mix/color-mix-demo-6.mp4',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'A Dash of Caution',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There are inevitable drawbacks to consider, as with any experimental or new feature, and ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' is no different.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Custom Properties and Fallbacks',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Since CSS custom properties support fallback values for when the property is not defined, it seemed like a good approach to use ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' as a progressive enhancement.',
        },
      ],
    },
    {
      code: `--background-color: color-mix(in srgb, red 50%, blue);
background: var(--background-color, var(--fallback-color));`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' is not supported, the ',
        },
        {
          kind: 'code',
          text: '--background-color',
        },
        {
          kind: 'text',
          text: ' property would not be defined, and therefor the ',
        },
        {
          kind: 'code',
          text: '--fallback-color',
        },
        {
          kind: 'text',
          text: ' would be used. Unfortunately, that’s not how this works.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'An interesting thing happens in unsupported browsers – the custom property would be defined with the function itself. Here’s an example of this from Chrome DevTools.',
        },
      ],
    },
    {
      image: {
        alt: 'Unsupported browsers, like Chrome, will use color-mix() as a value',
        src: colorMixDevtoolsSnippetImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Because the ',
        },
        {
          kind: 'code',
          text: '--background-color',
        },
        {
          kind: 'text',
          text: ' property is ',
        },
        {
          kind: 'emphasis',
          text: 'technically',
        },
        {
          kind: 'text',
          text: ' defined, the fallback won’t trigger.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, that’s not to say ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' can’t be used progressively, though. It can be paired with the ',
        },
        {
          kind: 'code',
          text: '@supports()',
        },
        {
          kind: 'text',
          text: ' function, but be mindful if you decide to do so. As exciting as it may be, with such limited support and potential for syntax and/or functionality changes, it may be best to hold off on mixing this little gem into an entire codebase.',
        },
      ],
    },
    {
      code: `@supports (background: color-mix(in srgb, red 50%, blue)) {
    --background-color: color-mix(in srgb, red 50%, blue);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'CurrentColor is Not Supported',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A powerful little piece of CSS is being able to use ',
        },
        {
          kind: 'code',
          text: 'currentColor',
        },
        {
          kind: 'text',
          text: ' as a value, keeping styles relative to their element. Unfortunately, this relative variable cannot be used with ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      code: `button {
    background: color-mix(in srgb, currentColor 50%, white);
}`,
      kind: 'code',
      language: 'css',
    },
    { changeId: 'relative-colors-supported', kind: 'note' },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The hope was to have ever greater control over relative colors, but unfortunately, using ',
        },
        {
          kind: 'code',
          text: 'currentColor',
        },
        {
          kind: 'text',
          text: ' in this way will not work. While ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' can’t achieve relative colors to this degree, new relative color syntax is also coming to CSS. ',
        },
        {
          href: 'https://www.stefanjudis.com/notes/new-in-css-relative-colors/',
          kind: 'link',
          label: 'Read about CSS relative color syntax with Stefan Judis',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Wrap-Up',
    },
    { changeId: 'wrap-up', kind: 'note' },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' may not be as powerful as something like ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ', there is definitely a place for it in a CSS tool belt – or kitchen cabinet. Wherever.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The use cases for contextual colors are intriguing, while the integration into design systems and themes to potentially simplify color palettes while retaining great flexibility is where I most want to experiment with the feature. However, those experiments are likely still a ways off due to the current browser support.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Personally, combining ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: ' with ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' is an area that seems particularly exciting, but without proper browser support yet, will be difficult to fully explore.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Where would you first implement ',
        },
        {
          kind: 'code',
          text: 'color-mix()',
        },
        {
          kind: 'text',
          text: '? 🤔',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Maybe it could be used as a mixin to roughly replicate the ',
        },
        {
          kind: 'code',
          text: 'lighten()',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'darken()',
        },
        {
          kind: 'text',
          text: ' SCSS functions. Could there be greater potential in the realm of user-generated themes? Or even web-based graphic editors and tools? Maybe it could be used as a simple color format converter based on device capabilities.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Nevertheless, CSS is providing the web with plenty of new and exciting ingredients. It’s only a matter of time before we start mixing up some incredible recipes.',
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
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix',
              kind: 'link',
              label: 'Color-Mix() on MDN',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://caniuse.com/?search=color-mix',
              kind: 'link',
              label: 'Support stats on caniuse.com',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://www.w3.org/TR/css-color-5/#color-mix',
              kind: 'link',
              label: 'Color-Mix() on W3 Color Module 5',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://codepen.io/collection/rxjELE',
              kind: 'link',
              label: 'Color-Mix() Demos Collection on CodePen',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2022-06-08',
  keyPoints: [
    'The color-mix() function blends two colors, in the color space you choose.',
    'The color space matters: the same two colors mix differently in each.',
    'Hover and active colors can come from one theme color, for a smaller palette.',
    'Transparent colors mix too, and the result averages their opacity.',
  ],
  publication: {
    href: 'https://www.smashingmagazine.com/2022/06/simplify-color-palette-css-color-mix/',
    name: 'Smashing Magazine',
  },
  slug: 'simplify-your-color-palette-with-css-color-mix',
  summary: 'Using color-mix() to streamline palettes and state colors.',
  tags: ['css'],
  title: 'Simplify Your Color Palette With CSS Color-Mix()',
  updates: [
    {
      changes: [
        {
          id: 'widely-supported',
          sources: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix',
              label: 'color-mix() CSS function',
            },
          ],
          text: [
            [
              { kind: 'code', text: 'color-mix()' },
              {
                kind: 'text',
                text: ' is supported in Chrome and Edge 111, Firefox 113 and Safari 16.2, and has been available across browsers since May 2023. MDN lists it as Baseline Widely available, not experimental.',
              },
            ],
          ],
          title: 'Supported across browsers',
        },
        {
          id: 'relative-colors-supported',
          sources: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_colors/Relative_colors',
              label: 'Using relative colors',
            },
          ],
          text: [
            [
              {
                kind: 'text',
                text: 'Relative color syntax is supported in Chrome and Edge 122, Firefox 128 and Safari 18.',
              },
            ],
          ],
          title: 'Relative color syntax is supported',
        },
        {
          id: 'wrap-up',
          sources: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix',
              label: 'color-mix() CSS function',
            },
            {
              href: 'https://www.w3.org/TR/css-color-5/',
              label: 'CSS Color Module Level 5',
            },
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/contrast-color',
              label: 'contrast-color() CSS function',
            },
          ],
          text: [
            [
              { kind: 'code', text: 'color-mix()' },
              {
                kind: 'text',
                text: ' has been available across browsers since May 2023.',
              },
            ],
            [
              { kind: 'code', text: 'color-contrast()' },
              {
                kind: 'text',
                text: ' moved out of CSS Color Module 5 to level 6, between its working drafts of April and June 2022. Module 5 now defines ',
              },
              { kind: 'code', text: 'contrast-color()' },
              {
                kind: 'text',
                text: ', which takes a color value and returns a contrasting color. It is supported in Chrome and Edge 147, Firefox 146 and Safari 26.',
              },
            ],
          ],
          title: 'Support, and color-contrast() moved',
        },
      ],
      date: '2026-12-15',
      isSignificant: true,
      summary:
        'color-mix() and relative color syntax are now supported across browsers. color-contrast() moved to CSS Color Level 6, and Level 5 defines contrast-color().',
    },
  ],
} satisfies ArticleContent;
