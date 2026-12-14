import colorContrastDemo1PosterImage from '@portfolio-assets/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-demo-1-poster.jpg';
import colorContrastDemo2PosterImage from '@portfolio-assets/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-demo-2-poster.jpg';
import colorContrastDemo3PosterImage from '@portfolio-assets/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-demo-3-poster.jpg';
import colorContrastDemo4Image from '@portfolio-assets/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-demo-4.jpeg';
import colorContrastDevtoolsSnippetImage from '@portfolio-assets/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-devtools-snippet.jpg';
import colorContrastSyntax1Image from '@portfolio-assets/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-syntax-1.jpg';
import colorContrastSyntax2Image from '@portfolio-assets/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-syntax-2.jpg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/manage-accessible-design-system-themes-with-css-color-contrast.md` (0ab96aa). */
export const manageAccessibleDesignSystemThemesWithCssColorContrast = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There’s certainly no shortage of design systems available to use when building your next project. Between IBM’s ',
        },
        {
          href: 'https://carbondesignsystem.com/',
          kind: 'link',
          label: 'Carbon',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          href: 'https://design.wonderflow.ai/',
          kind: 'link',
          label: 'Wanda',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          href: 'https://nordhealth.design/',
          kind: 'link',
          label: 'Nord',
        },
        {
          kind: 'text',
          text: ', there are plenty of terrific design systems to choose from. Yet, while each one contains its own nuances and opinions, most share a similar goal — simplifying the development process of creating beautifully accessible user interfaces.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s an admirable goal and, honestly, one that has led me to shift my own career into design systems. But a core feature at the foundation of many design systems is the extensibility for theming. And why wouldn’t it be? Without some flexibility for branding, every product using a particular system would look the same, ',
        },
        {
          kind: 'emphasis',
          text: 'à la Bootstrap around 2012',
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
          text: 'While providing support for custom themes is vital, it also leaves the most well-intentioned system’s accessibility at the mercy of the implementation. Some teams may spend weeks, if not months, defining their ideal color palette for a rebranding. They’ll labor over each shade and color combination to ensure everything is reliable, informative, and accessible.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Others simply can’t and/or won’t do that.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s one thing to require ',
        },
        {
          kind: 'code',
          text: 'alt',
        },
        {
          kind: 'text',
          text: ' text on an ',
        },
        {
          kind: 'code',
          text: 'img',
        },
        {
          kind: 'text',
          text: ' element or a ',
        },
        {
          kind: 'code',
          text: 'label',
        },
        {
          kind: 'text',
          text: ' for an ',
        },
        {
          kind: 'code',
          text: 'input',
        },
        {
          kind: 'text',
          text: ' element, but enforcing accessible color palettes is an entirely different beast. It’s a beast with jagged yellow teeth, fiery-red eyes, and green scales covering its body like sheets of crocodile armor.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'At least you ',
        },
        {
          kind: 'emphasis',
          text: 'think',
        },
        {
          kind: 'text',
          text: ' it is. For all you know, it could be a beast of nothing more than indistinct shades of black and slightly darker black.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'And therein lies the problem.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The CSS Color-Contrast() Function',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Building inclusive products doesn’t mean supporting devices but supporting the people using them.',
          },
        ],
      ],
    },
    { changeId: 'released-as-contrast-color', kind: 'note' },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The CSS ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' function is an experimental feature which is currently a part of ',
        },
        {
          href: 'https://www.w3.org/TR/css-color-5/#contrast-color',
          kind: 'link',
          label: 'Color Module 5',
        },
        {
          kind: 'text',
          text: '. Its purpose — and the reason for the excitement of this article — is to select the greatest contrasting color from a list when compared against a base color.',
        },
      ],
    },
    {
      image: {
        alt: 'The syntax of color-contrast(), annotated: color-contrast(#000 vs #FFF, #F00). Based on this color, #000, select the most contrasting color from this list, #FFF and #F00.',
        src: colorContrastSyntax1Image,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Color Me Intrigued',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It was Rachel Andrew’s talk at AxeCon 2022, “',
        },
        {
          href: 'https://www.deque.com/axe-con/sessions/new-css-with-accessibility-in-mind/',
          kind: 'link',
          label: 'New CSS With Accessibility in Mind',
        },
        {
          kind: 'text',
          text: '”, where I was introduced to ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: '. I scribbled the function down into my notebook and circled it multiple times to ',
        },
        {
          kind: 'emphasis',
          text: 'make it pop',
        },
        {
          kind: 'text',
          text: '. Because my mind has been entirely in the world of design systems as of late, I wondered how big of an impact this little CSS feature could have in that context.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In her presentation, Rachel ',
        },
        {
          href: 'https://codepen.io/rachelandrew/pen/XWzapXJ',
          kind: 'link',
          label: 'demoed the new feature',
        },
        {
          kind: 'text',
          text: ' by dynamically defining text colors based on a background. So, let’s start there as well, by setting background and text colors on an ',
        },
        {
          kind: 'code',
          text: 'article',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      code: `article {
    --article-bg: #222;

    background: var(--article-bg);
    color: color-contrast(var(--article-bg) vs #fff, #000);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We start by defining the ',
        },
        {
          kind: 'code',
          text: '--article-bg',
        },
        {
          kind: 'text',
          text: ' custom property as a dark gray, ',
        },
        {
          kind: 'code',
          text: '#222',
        },
        {
          kind: 'text',
          text: '. That property is then used as the base color in the ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' function and compared against each item in the color list to find the highest contrasting value.',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'strong',
              text: 'Base Color',
            },
            {
              kind: 'text',
              text: ' #222, ',
            },
            {
              kind: 'strong',
              text: 'Color List',
            },
            {
              kind: 'text',
              text: ' #FFF = ',
            },
            {
              kind: 'strong',
              text: 'Contrast Ratio',
            },
            {
              kind: 'text',
              text: ' 15.9',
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
              text: ' #222, ',
            },
            {
              kind: 'strong',
              text: 'Color List',
            },
            {
              kind: 'text',
              text: ' #000 = ',
            },
            {
              kind: 'strong',
              text: 'Contrast Ratio',
            },
            {
              kind: 'text',
              text: ' 1.32',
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
          text: 'As a result, the article’s ',
        },
        {
          kind: 'code',
          text: 'color',
        },
        {
          kind: 'text',
          text: ' will be set to white, ',
        },
        {
          kind: 'code',
          text: '#FFF',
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
          text: 'But this can be taken further.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We can effectively chain ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' functions by using the result of one as the base color of another. Let’s extend the ',
        },
        {
          kind: 'code',
          text: 'article',
        },
        {
          kind: 'text',
          text: ' example by defining the ',
        },
        {
          kind: 'code',
          text: '::selection',
        },
        {
          kind: 'text',
          text: ' color relative to its text.',
        },
      ],
    },
    {
      code: `article {
    --article-bg: #222;
    --article-color: color-contrast(var(--article-bg) vs #fff, #000);

    background: var(--article-bg);
    color: var(--article-color);

    ::selection {
        background: color-contrast(var(--article-color) vs #fff, #000);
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
          text: 'Now, as the text color is defined, so will its selection background.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/KKZzeEj',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Contrast(): Text and ::selection Demo',
    },
    {
      caption:
        'Results of using color-contrast() for text and ::selection colors',
      description:
        'Text is selected across a light heading, a tan card and a dark card. Each selection has a different background, and the text stays readable on all three.',
      kind: 'video',
      poster: colorContrastDemo1PosterImage,
      src: '/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-demo-1.mp4',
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
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' function isn’t limited to only comparing HEX codes either. In fact, it can compare multiple color types at once. The previous example can be modified to use different color types while returning the same results.',
        },
      ],
    },
    {
      code: `article {
    --article-bg: rgb(34, 34, 34);
    --article-color: color-contrast(var(--article-bg) vs hsl(0, 0%, 100%), black);

    background: var(--article-bg);
    color: var(--article-color);

    ::selection {
        background: color-contrast(var(--article-color) vs hsl(0, 0%, 100%), black);
    }
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'From Pseudo-Elements to Pseudo-Classes',
    },
    { changeId: 'focus-ring-list', kind: 'note' },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Setting text and ',
        },
        {
          kind: 'code',
          text: '::selection',
        },
        {
          kind: 'text',
          text: ' colors dynamically can be intriguing, but it’s not exactly like being in a high-speed car chase with Burt Reynolds either — at least, I wouldn’t think. Text and background colors tend to be quite static. Once they’re rendered, they don’t often change.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So, let’s shift gears and ',
        },
        {
          kind: 'emphasis',
          text: 'focus',
        },
        {
          kind: 'text',
          text: ' 🥁 on interactive elements and their pseudo-classes.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'It’s essential that all interactive elements have compliant focus indicators, but it’s rarely as straight forward as creating a single, universal style.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When navigating a page by keyboard, there tends to be quite a variety of tab stops along the way — links inside of body text, buttons, and inputs, maybe even a card or a linked image. While it’s essential that each of these elements have a compliant focus indicator, it’s rarely as straightforward as creating a single, universal style. Using ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' can help.',
        },
      ],
    },
    {
      code: `:root {
    --body-bg: #131e25;
}

button {
    --btn-bg: #ffba76;
    --btn-color: color-contrast(var(--btn-bg) vs #fff, #000);

    background: var(--btn-bg);
    color: var(--btn-color);

    &:hover {
        --btn-bg: #b15900;
    }

    &:focus {
        --color-list: var(--btn-bg), var(--btn-color), #bbb, #555;
        box-shadow: 0 0 1px 3px color-contrast(var(--body-bg) vs var(--color-list));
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
          text: 'There’s a lot going on in this snippet demonstrating the potential of ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ', so let’s go through it.',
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
          text: '--btn-bg',
        },
        {
          kind: 'text',
          text: ' custom property is used as the base color in selecting the ',
        },
        {
          kind: 'code',
          text: '--btn-color',
        },
        {
          kind: 'text',
          text: ' value. Anytime ',
        },
        {
          kind: 'code',
          text: '--btn-bg',
        },
        {
          kind: 'text',
          text: ' changes, ',
        },
        {
          kind: 'code',
          text: '--btn-color',
        },
        {
          kind: 'text',
          text: ' will be redefined as well. This is leveraged in the ',
        },
        {
          kind: 'code',
          text: ':hover',
        },
        {
          kind: 'text',
          text: ' state, doing away with pairing button colors manually and letting ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' do it automatically.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The ',
        },
        {
          kind: 'code',
          text: ':focus',
        },
        {
          kind: 'text',
          text: ' styles is where this approach can be expanded by using the ',
        },
        {
          kind: 'code',
          text: '--body-bg',
        },
        {
          kind: 'text',
          text: ' custom property as the base color. It’s compared to the current button styles. What this provides is the ability to have contextually-aware focus styles. Should the default focus styles be too low contrast given the element’s background placement, a color matching that element can be used. Of course, the color list can also contain safe fallbacks, just in case.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/WNdrXyG',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Contrast(): Button and :focus Demo',
    },
    {
      caption:
        'Results of color-contrast() on button :hover and :focus pseudo-classes',
      description:
        'The pointer moves over an orange button and its background darkens. Then the keyboard moves focus to the button, which shows a light outline that stands out from the dark page.',
      kind: 'video',
      poster: colorContrastDemo2PosterImage,
      src: '/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-demo-2.mp4',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The requirements for compliant focus indicators stretch beyond the scope of this article, but Stephanie Eckles’ presentation, “',
        },
        {
          href: 'https://www.deque.com/axe-con/sessions/modern-css-upgrades-to-improve-accessibility/',
          kind: 'link',
          label: 'Modern CSS Upgrades To Improve Accessibility',
        },
        {
          kind: 'text',
          text: '” covers them in great detail and with clear examples.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Define a Target Contrast Ratio',
    },
    { changeId: 'lists-and-targets', kind: 'note' },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Earlier, I may have been a ',
        },
        {
          kind: 'emphasis',
          text: 'touch blasé',
        },
        {
          kind: 'text',
          text: ' about the optional third parameter for ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: '. When in reality, this is where the feature showcases its potential.',
        },
      ],
    },
    {
      image: {
        alt: 'The syntax of color-contrast() with a target, annotated: color-contrast(#000 vs #FFF, #F00 to AA). Based on this color, #000, select the first color from this list, #FFF and #F00, that meets or exceeds the target contrast, AA.',
        src: colorContrastSyntax2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The optional third parameter for color-contrast() defines a target contrast ratio. The parameter accepts either a keyword - AA, AA-large, AAA, and AAA-large - or a number. When a target contrast is defined, the first color from the color list that meets or exceeds it is selected.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/OJzWPwe',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Contrast(): Target Contrast Demo',
    },
    {
      caption: 'Results of dynamic target contrasts',
      description:
        'A menu and a slider change the target contrast of text on a dark panel. As the target rises from AA to AAA and beyond, the panel’s color moves from teal to mint, tan and white.',
      kind: 'video',
      poster: colorContrastDemo3PosterImage,
      src: '/articles/manage-accessible-design-system-themes-with-css-color-contrast/color-contrast-demo-3.mp4',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When a target contrast is defined, ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' will return the first value from the color list that meets the target. However, when no value in the color list meets the target contrast, it’s where the magic happens.',
        },
      ],
    },
    {
      code: `h1 {
    color: color-contrast(#000 vs #111, #222 to AA);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Looking at the base color of black and the color list of two dark shades of gray, there’s no value that would meet the ',
        },
        {
          kind: 'code',
          text: 'AA (4.5)',
        },
        {
          kind: 'text',
          text: ' target contrast. So, what happens?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If the color list does not contain a value that meets the target contrast, CSS will fill in the blanks with one that does — either black or white.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/zYpNzYb',
      kind: 'embed',
      provider: 'codepen',
      title: 'CSS Color-Contrast(): Low Contrast Demo',
    },
    {
      image: {
        alt: 'Low contrast results with and without a target contrast defined.',
        src: colorContrastDemo4Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is where ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' could really empower design systems to enforce a specific level of accessibility.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s break this down.',
        },
      ],
    },
    {
      code: `.dark-mode {
    --bg: #000;
    --color-list: #111, #222;
}

.dark-mode {
    background: var(--bg);
    color: color-contrast(var(--bg) vs var(--color-list));

    &.with-target {
        color: color-contrast(var(--bg) vs var(--color-list) to AA);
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
          text: 'The magic here happens when the two ',
        },
        {
          kind: 'code',
          text: 'color',
        },
        {
          kind: 'text',
          text: ' declarations are compared.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The base ',
        },
        {
          kind: 'code',
          text: '.dark-mode',
        },
        {
          kind: 'text',
          text: ' class does not use a target contrast. This results in the ',
        },
        {
          kind: 'code',
          text: 'color',
        },
        {
          kind: 'text',
          text: ' being defined as ',
        },
        {
          kind: 'code',
          text: '#222',
        },
        {
          kind: 'text',
          text: ', the highest contrasting value from the color list relative to its base color of black. Needless to say, the contrast ratio of ',
        },
        {
          kind: 'code',
          text: '1.32',
        },
        {
          kind: 'text',
          text: ' may be the highest, but it’s far from accessible.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Compare this to when the ',
        },
        {
          kind: 'code',
          text: '.dark-mode',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: '.with-target',
        },
        {
          kind: 'text',
          text: ' classes are combined, and a target contrast is specified. Despite using the same base color and color list, the result is much different. When no value in the color list meets the ',
        },
        {
          kind: 'code',
          text: 'AA (4.5)',
        },
        {
          kind: 'text',
          text: ' target contrast, the function selects a value that does. In this case, white.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is where the potential of ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' is the brightest.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the context of design systems, this would allow a system to enforce a level of color accessibility with very granular control. That level could also be a ',
        },
        {
          kind: 'code',
          text: ':root',
        },
        {
          kind: 'text',
          text: '-scoped custom property allowing the target contrast to be dynamic yet global. There’s a real feeling of control on the product side, but that comes at a cost during the implementation.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There’s a logical disconnect between the code and the result. The code doesn’t communicate that the color white will be the result. And, of course, that control on the product side translates to uncertainty with the implementation. If a person is using a design system and passes specific colors into their theme, why are black and white being used instead?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The first concern could be remedied by understanding the ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' feature more deeply, and the second could be alleviated by clear, communicative documentation. However, in both cases, this shifts the burden of expectation onto the implementation side, which is not ideal.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In some cases, the explicit control will justify the costs. However, there are other drawbacks to ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' that will need to be considered in all cases.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Not All That Glitters Is Gold',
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
          text: 'color-contrast()',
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
      text: 'Color and Visual Contrasts are Different Things',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When using ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' to determine text color based on its background, the function is comparing exactly that — the colors. What ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          kind: 'emphasis',
          text: 'does not',
        },
        {
          kind: 'text',
          text: ' take into consideration are other styles that may affect visual contrast, such as font size, weight, and opacity.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This means it’s possible to have a color pairing that technically meets a specific contrast threshold but still results in an inaccessible text because its size is too small, weight is too light, or its opacity is too transparent.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To learn more about accessible typography, I highly recommend Carie Fisher’s talk, “',
        },
        {
          href: 'https://www.deque.com/axe-con/sessions/accessible-typography-essentials/',
          kind: 'link',
          label: 'Accessible Typography Essentials',
        },
        {
          kind: 'text',
          text: '.”',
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
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' as a progressive enhancement.',
        },
      ],
    },
    {
      code: `--article-color: color-contrast(#000 vs #333, #fff);
color: var(--article-color, var(--fallback-color));`,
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
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' is not supported, the ',
        },
        {
          kind: 'code',
          text: '--article-color',
        },
        {
          kind: 'text',
          text: ' property would not be defined, and therefore the ',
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
          text: 'An interesting thing happens in unsupported browsers — the custom property would be defined with the function itself. Here’s an example of this from Chrome DevTools:',
        },
      ],
    },
    {
      image: {
        alt: 'Unsupported browsers, like Chrome, will use color-contrast() as a value',
        src: colorContrastDevtoolsSnippetImage,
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
          text: '--article-color',
        },
        {
          kind: 'text',
          text: ' property is technically defined, the fallback won’t trigger.',
        },
      ],
    },
    { changeId: 'detecting-support', kind: 'note' },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, that’s not to say ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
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
          text: ' function, but be mindful if you decide to do so. As exciting as it may be, with such limited support and potential for syntax and/or functionality changes, it may be best to hold off on sprinkling this little gem throughout an entire codebase.',
        },
      ],
    },
    {
      code: `@supports (color: color-contrast(#000 vs #fff, #eee)) {
    --article-color: color-contrast(var(--article-color) vs #fff, #000);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'The Highest Contrast Doesn’t Mean Accessible Contrast',
    },
    { changeId: 'highest-contrast-list', kind: 'note' },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Despite the control ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ' can offer with colors and themes, there are still limitations. When the function compares the base color against the list and no target contrast is specified, it will select the highest contrasting value. Just because the two colors offer the greatest contrast ratio, it doesn’t mean it’s an accessible one.',
        },
      ],
    },
    {
      code: `h1 {
    background: #000;
    color: color-contrast(#000 vs #111, #222);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this example, the background color of black. ',
        },
        {
          kind: 'code',
          text: '#000',
        },
        {
          kind: 'text',
          text: ' is compared against two shades of dark gray. While ',
        },
        {
          kind: 'code',
          text: '#222',
        },
        {
          kind: 'text',
          text: ' would be selected for having the “greatest” contrast ratio, pairing it with black would be anything but great.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'No Gradient Support',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In hindsight, it was maybe a touch ambitious trying gradients with ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: '. Nevertheless, through some testing, it seems gradients are not supported. Which, once I thought about it, makes sense.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If a gradient transitioned from black to white, what would the base color be? And wouldn’t it need to be relative to the position of the content? It’s not like the function can interpret the UI. However, Michelle Barker has experimented with ',
        },
        {
          href: 'https://codepen.io/michellebarker/pen/LYQPYoq',
          kind: 'link',
          label: 'using CSS color-mix() and color-contrast() together',
        },
        {
          kind: 'text',
          text: ' to support this exact use case.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s not you, ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ', it’s me. Well, it’s actually the gradients, but you know what I mean.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Wrapping Up',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'That was a lot of code and demos, so let’s take a step back and review ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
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
          text: 'The function compares a base color against a color list, then selects the highest contrasting value. Additionally, it can compare those values against a target contrast ratio and either select the first color to meet that threshold or use a dynamic color that does. Pair this with progressive enhancement, and we’ve got a feature that can drastically improve web accessibility.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I believe there are still plenty of unexplored areas and use cases for ',
        },
        {
          kind: 'code',
          text: 'color-contrast()',
        },
        {
          kind: 'text',
          text: ', so I want to end this article with some additional thoughts and/or questions.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'How do you see this feature being leveraged when working with different color modes, like light, dark, and high contrast? Could a React-based design system expose an optional ',
        },
        {
          kind: 'code',
          text: 'targetContrast',
        },
        {
          kind: 'text',
          text: ' prop on its ',
        },
        {
          kind: 'code',
          text: 'ThemeProvider',
        },
        {
          kind: 'text',
          text: ' in order to enforce accessibility if the theme falls short? Would there be a use case for the function to return the lowest contrasting value instead? If there were two base colors, could the function be used to find the best contrasting value between them?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What do you think?',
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
              href: 'https://www.deque.com/axe-con/sessions/new-css-with-accessibility-in-mind/',
              kind: 'link',
              label: '“New CSS with Accessibility in Mind”',
            },
            {
              kind: 'text',
              text: ', Rachel Andrew',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://css-tricks.com/exploring-color-contrast-for-the-first-time/',
              kind: 'link',
              label: '“Exploring color-contrast() for the First Time”',
            },
            {
              kind: 'text',
              text: ', Chris Coyier',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-contrast%28%29',
              kind: 'link',
              label: 'Color-Contrast() on MDN',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://caniuse.com/?search=color-contrast%28%29',
              kind: 'link',
              label: 'Support stats on caniuse.com',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://www.w3.org/TR/css-color-5/#contrast-color',
              kind: 'link',
              label: 'Color-Contrast() on W3 Color Module Level 5',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2022-05-26',
  keyPoints: [
    'The released contrast-color() picks black or white, whichever contrasts more.',
    'The released function takes no color list or target ratio.',
    'The highest contrast in a list isn’t always an accessible one.',
    'It’s supported in Safari 26, Firefox 146 and Chrome and Edge 147.',
  ],
  publication: {
    href: 'https://www.smashingmagazine.com/2022/05/accessible-design-system-themes-css-color-contrast/',
    name: 'Smashing Magazine',
  },
  slug: 'manage-accessible-design-system-themes-with-css-color-contrast',
  summary:
    'Using color-contrast(), now contrast-color(), to keep design system themes and handoff colors sufficiently contrasting.',
  tags: ['accessibility', 'css', 'design-systems'],
  title: 'Manage Accessible Design System Themes With CSS Color-Contrast()',
  updates: [
    {
      changes: [
        {
          code: {
            code: 'article {\n    --article-bg: #222;\n\n    background: var(--article-bg);\n    color: contrast-color(var(--article-bg));\n}',
            language: 'css',
          },
          id: 'released-as-contrast-color',
          replaced: {
            from: 'The color-contrast() function picks the color that contrasts most with a background.',
            to: 'The released contrast-color() picks black or white, whichever contrasts more.',
          },
          sources: [
            {
              href: 'https://webkit.org/blog/16929/contrast-color/',
              label: 'How to have the browser pick a contrasting color in CSS',
            },
            {
              href: 'https://www.w3.org/TR/css-color-5/',
              label: 'CSS Color Module Level 5',
            },
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/contrast-color',
              label: 'contrast-color() CSS function',
            },
          ],
          text: [
            [
              { kind: 'code', text: 'color-contrast()' },
              {
                kind: 'text',
                text: ' was the name used in early Safari Technology Previews. The function browsers released is ',
              },
              { kind: 'code', text: 'contrast-color()' },
              {
                kind: 'text',
                text: ', so the snippets and demos in this article don’t work as written.',
              },
            ],
            [
              {
                kind: 'text',
                text: 'The released function is simpler. It takes one color and returns white or black, whichever contrasts more. It takes no list of candidates and no target ratio, which are now in the CSS Color Level 6 draft. It’s no longer experimental: Safari 26, Firefox 146, and Chrome and Edge 147 support it, and it became Baseline Newly available in April 2026.',
              },
            ],
          ],
          title: 'Renamed, simplified and now supported',
        },
        {
          id: 'focus-ring-list',
          sources: [
            {
              href: 'https://www.w3.org/TR/css-color-5/',
              label: 'CSS Color Module Level 5',
            },
          ],
          text: [
            [
              {
                kind: 'text',
                text: 'The released function takes no list of candidate colors, so the focus ring below has no direct equivalent. It can only return white or black.',
              },
            ],
          ],
          title: 'No color list for the focus ring',
        },
        {
          id: 'lists-and-targets',
          sources: [
            {
              href: 'https://www.w3.org/TR/css-color-5/',
              label: 'CSS Color Module Level 5',
            },
            {
              href: 'https://drafts.csswg.org/css-color-6/',
              label: 'CSS Color Module Level 6',
            },
          ],
          text: [
            [
              {
                kind: 'text',
                text: 'Candidate lists and target ratios moved out of CSS Color Level 5 and into the Level 6 draft, between its working drafts of April and June 2022. The draft uses a new syntax, such as ',
              },
              {
                kind: 'code',
                text: 'contrast-color(wheat tbd-bg wcag2(aa), bisque, olive)',
              },
              {
                kind: 'text',
                text: ', and still falls back to white or black when no candidate qualifies.',
              },
            ],
          ],
          title: 'Lists and targets moved to Level 6',
        },
        {
          code: {
            code: '@supports (color: contrast-color(red)) {\n    /* contrast-color() is available */\n}',
            language: 'css',
          },
          id: 'detecting-support',
          replaced: {
            from: 'It was still experimental at the time of writing, so check browser support.',
            to: 'It’s supported in Safari 26, Firefox 146 and Chrome and Edge 147.',
          },
          sources: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/contrast-color',
              label: 'contrast-color() CSS function',
            },
          ],
          text: [
            [
              {
                kind: 'text',
                text: 'The condition below tests the old name and syntax. To detect the released function, test ',
              },
              { kind: 'code', text: 'contrast-color()' },
              { kind: 'text', text: ' with one color.' },
            ],
          ],
          title: 'A condition for the released function',
        },
        {
          id: 'highest-contrast-list',
          sources: [
            {
              href: 'https://www.w3.org/TR/css-color-5/',
              label: 'CSS Color Module Level 5',
            },
          ],
          text: [
            [
              {
                kind: 'text',
                text: 'The released function takes no list, so the example below doesn’t work as written. It returns white or black, whichever contrasts more with the color it’s given.',
              },
            ],
          ],
          title: 'No color list to choose from',
        },
        {
          id: 'summary',
          replaced: {
            from: 'Using color-contrast() to keep design system themes and handoff colors sufficiently contrasting.',
            to: 'Using color-contrast(), now contrast-color(), to keep design system themes and handoff colors sufficiently contrasting.',
          },
          sources: [
            {
              href: 'https://www.w3.org/TR/css-color-5/',
              label: 'CSS Color Module Level 5',
            },
          ],
          text: [
            [
              {
                kind: 'text',
                text: 'The summary now gives the function’s released name beside the original one.',
              },
            ],
          ],
          title: 'Summary names the released function',
        },
        {
          id: 'level-5-link',
          replaced: {
            from: 'https://www.w3.org/TR/css-color-5/#colorcontrast',
            to: 'https://www.w3.org/TR/css-color-5/#contrast-color',
          },
          sources: [
            {
              href: 'https://www.w3.org/TR/css-color-5/',
              label: 'CSS Color Module Level 5',
            },
          ],
          text: [
            [
              {
                kind: 'text',
                text: 'CSS Color Level 5 no longer has a ',
              },
              { kind: 'code', text: '#colorcontrast' },
              { kind: 'text', text: ' section. Its link now goes to ' },
              { kind: 'code', text: '#contrast-color' },
              { kind: 'text', text: '.' },
            ],
          ],
          title: 'Level 5 link updated',
        },
        {
          id: 'tldr-target',
          replaced: {
            from: 'With a target, such as AA, it picks the first color that meets it.',
            to: 'The released function takes no color list or target ratio.',
          },
          sources: [
            {
              href: 'https://www.w3.org/TR/css-color-5/',
              label: 'CSS Color Module Level 5',
            },
          ],
          text: [
            [
              {
                kind: 'text',
                text: 'The TL;DR point about targets describes the Level 5 draft’s earlier function, not the released one.',
              },
            ],
          ],
          title: 'TL;DR point on targets',
        },
      ],
      date: '2026-12-14',
      isSignificant: true,
      summary:
        'color-contrast() was renamed contrast-color() and now returns white or black from a single color, with no list or target. It works in Safari 26, Firefox 146 and Chrome and Edge 147.',
    },
  ],
} satisfies ArticleContent;
