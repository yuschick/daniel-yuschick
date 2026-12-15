import browserSupportImage from '@portfolio-assets/articles/a-deep-dive-into-css-individual-transform-properties/browser-support.png';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/greater-animations-with-individual-css-transform-properties.md` (0ab96aa). */
export const aDeepDiveIntoCssIndividualTransformProperties = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There’s a chance you’ve never known CSS without its ability to transform properties. That functionality is at the core of CSS and a cornerstone of user interfaces (UI) as we know them today. However, in recent years, CSS hasn’t shied away from overhauling some of its most foundational pieces. After revolutionizing layouts with ',
        },
        {
          href: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
          kind: 'link',
          label: 'flexbox',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          href: 'https://css-tricks.com/snippets/css/complete-guide-grid/',
          kind: 'link',
          label: 'grid',
        },
        {
          kind: 'text',
          text: ' and restructuring its box model with ',
        },
        {
          href: 'https://www.danyuschick.com/articles/css-logical-properties-are-the-future-of-the-web-and-i18n/',
          kind: 'link',
          label: 'logical properties',
        },
        {
          kind: 'text',
          text: ', it was time to introduce its next evolution…',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Transforms.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For as soft and welcoming as many subtle UI interactions may appear, creating and editing them can be anything but. This is because CSS has a single ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property to manage all of its different values, like ',
        },
        {
          kind: 'code',
          text: 'rotate',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'scale',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'translate',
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
          text: 'When transforming a single value, a single property works well. However, when working with multiple values, it becomes a burdensome, cognitive load — a cognitive load CSS looks to resolve by introducing individual transform properties.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'First, let’s review the current ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property, then discover how its functionality is improved by using the new individual transform properties. Let’s get started.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Challenges of the transform Property',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In order to understand the benefits of individual transform properties, let’s first look at the two key challenges they’re trying to address. Neither of them is immediately obvious when starting out.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Use It or Lose It',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The following ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property isn’t too complicated. It will scale, translate, then rotate the element.',
        },
      ],
    },
    {
      code: `.item {
    transform: scale(1.5) translate(0, 50%) rotate(90deg);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But what happens to the ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' if we want to change the scale amount on ',
        },
        {
          kind: 'code',
          text: 'hover',
        },
        {
          kind: 'text',
          text: '?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Every ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' function must be defined in every state or its value will be lost. In order to scale down the item on ',
        },
        {
          kind: 'code',
          text: 'hover',
        },
        {
          kind: 'text',
          text: ' without losing its ',
        },
        {
          kind: 'code',
          text: 'translate',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'rotate',
        },
        {
          kind: 'text',
          text: ' values, they both must be duplicated along with the updated scale value.',
        },
      ],
    },
    {
      code: `.item:hover {
    transform: scale(0.5) translate(0, 50%) rotate(90deg);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For a single ',
        },
        {
          kind: 'code',
          text: 'hover',
        },
        {
          kind: 'text',
          text: ' state, this may not be too much of a burden. But this becomes more complicated as transforms grow or when creating animations with multiple frames.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, needing to duplicate every ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' function presents another challenge.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Order of Operations',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When creating transforms with more than one function, it’s important to note that the browser will apply the values in order from left to right. This means the following transforms will, visually, have different results, despite having the same value.',
        },
      ],
    },
    {
      code: `.item:first-child {
    transform: scale(1.75) translate(0, 50%);
}

.item:last-child {
    transform: translate(0, 50%) scale(1.75);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After the first item scales, it will be translated relative to its new size. Meanwhile, the second item will scale after translating, resulting in an element not positioned exactly like the first.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/YzaBMer',
      kind: 'embed',
      provider: 'codepen',
      title: 'The order of transform functions changes the result',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As transformations grow more complex and more ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' functions are used, the more difficult it becomes to manage the entire property. Take an animation with multiple frames as an example:',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/BarMOMM',
      kind: 'embed',
      provider: 'codepen',
      title: 'An animation with the transform property',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When creating an animation with multiple ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' values, the cognitive load to manage each property in its correct order across each frame can become quite a burden.',
        },
      ],
    },
    {
      code: `@keyframes animate {
    10%,
    15% {
        transform: translateX(0);
    }
    16% {
        transform: translateX(0) scale(0.5);
    }
    18% {
        transform: translateX(0) scale(1.5);
    }
    20% {
        transform: translateX(0) scale(1);
    }
    50% {
        transform: translateX(50%) scale(1) rotate(180deg);
    }
    65% {
        transform: translateX(-50%) scale(1) rotate(180deg);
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
          text: 'It’s these challenges and cognitive loads that look to be removed by the introduction of CSS individual transform properties.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'What are CSS Individual Transform Properties?',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'CSS has introduced three new individual transform properties: ',
        },
        {
          kind: 'code',
          text: 'rotate',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'scale',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'translate',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      code: `.item {
    rotate: 180deg;
    scale: 1.5;
    translate: 50% 0;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'These new properties work like the legacy ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' functions but without the legacy challenges.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Because these new individual properties are independent of one another, there is no need to duplicate values across states. And without the need to duplicate values across states, the order becomes much easier to manage, except individual transform properties are not dependent on their order, either.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Where the legacy ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' functions are applied in order from left to right, the individual transform properties are applied in a much more favorable sequence: 1. translate 2. rotate 3. scale.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the key challenges of working with the ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property out of the way, the previous animation can be refactored into a more manageable and legible ',
        },
        {
          kind: 'code',
          text: '@keyframes',
        },
        {
          kind: 'text',
          text: ' block seen below:',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/XWEOxRa',
      kind: 'embed',
      provider: 'codepen',
      title: 'The same animation with individual transform properties',
    },
    {
      code: `@keyframes animate {
    10%,
    15% {
        scale: 1;
        translate: 0;
    }
    16% {
        scale: 0.5;
    }
    18% {
        scale: 1.5;
    }
    20% {
        rotate: 0deg;
        scale: 1;
    }
    50% {
        rotate: 180deg;
        translate: 50% 0;
    }
    65% {
        rotate: 180deg;
        translate: -50% 0;
    }
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Individual Transform Property Considerations',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Individual transform properties require a few other considerations when using them that may be different than their legacy equivalents. We’ll go over them in a little more depth below.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Some Properties Left Behind',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While CSS has introduced the three individual properties ',
        },
        {
          kind: 'code',
          text: 'rotate',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'scale',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'translate',
        },
        {
          kind: 'text',
          text: ', the remaining ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' functions have not been given the same priority. Because of this, the individual and ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' properties can work together.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'You can visit ',
        },
        {
          href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/transform',
          kind: 'link',
          label: 'MDN for a full list of transform functions',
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
      text: 'transform-origin',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When transforming an element, it’s common to also use the ',
        },
        {
          kind: 'code',
          text: 'transform-origin',
        },
        {
          kind: 'text',
          text: ' property. While most browsers default to transforming an element, such as rotating an image from its center point, the ',
        },
        {
          kind: 'code',
          text: 'transform-origin',
        },
        {
          kind: 'text',
          text: ' property allows explicit control over the point from which an element is transformed.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Because the two properties had similar names, ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'transform-origin',
        },
        {
          kind: 'text',
          text: ', the mental model was pretty clear that these two properties were related — a mental model that has been disconnected from the individual transform properties.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, despite the property names no longer being aligned, the ',
        },
        {
          kind: 'code',
          text: 'rotate',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'scale',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'translate',
        },
        {
          kind: 'text',
          text: ' properties all function as transforms that still adhere to any ',
        },
        {
          kind: 'code',
          text: 'transform-origin',
        },
        {
          kind: 'text',
          text: ' values as expected. This means existing transforms which utilize explicit ',
        },
        {
          kind: 'code',
          text: 'transform-origin',
        },
        {
          kind: 'text',
          text: ' points can be refactored to use individual transform properties without any conflicts.',
        },
      ],
    },
    {
      code: `.item {
    scale: 1.5;
    transform-origin: top right;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Setting Values to 0',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When setting nearly any value in CSS to ',
        },
        {
          kind: 'code',
          text: '0',
        },
        {
          kind: 'text',
          text: ', it’s generally acceptable to not supply any unit to the value. When the value is ',
        },
        {
          kind: 'code',
          text: '0',
        },
        {
          kind: 'text',
          text: ', it doesn’t really matter if it’s ',
        },
        {
          kind: 'code',
          text: '0px',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: '0rem',
        },
        {
          kind: 'text',
          text: '. The same applies to the ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property and rotate function.',
        },
      ],
    },
    {
      code: `.item {
    transform: rotate(90deg);
}

.item:hover {
    transform: rotate(0);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, when using the individual ',
        },
        {
          kind: 'code',
          text: 'rotate',
        },
        {
          kind: 'text',
          text: ' property, a unit or CSS keyword must be defined.',
        },
      ],
    },
    {
      code: `.item {
    rotate: 90deg;
}

.item:hover {
    // ❌ Will not rotate without a unit
    rotate: 0;

    // ✅ Will rotate with a unit specified
    rotate: 0deg;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'The will-change Property',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Much like ',
        },
        {
          kind: 'code',
          text: 'transform-origin',
        },
        {
          kind: 'text',
          text: ', the individual transform properties also work together with the ',
        },
        {
          kind: 'code',
          text: 'will-change',
        },
        {
          kind: 'text',
          text: ' property. Although, the same ',
        },
        {
          href: 'https://dev.opera.com/articles/css-will-change-property/',
          kind: 'link',
          label: 'considerations when using will-change',
        },
        {
          kind: 'text',
          text: 'should still be followed, such as only applying the property if the animation or transform is already suffering from performance issues.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If the ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property isn’t causing any performance issues, the switch to individual transform properties will not change that.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Overall Performance',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The use of individual transform properties is just as efficient as the original ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Support and Fallbacks',
    },
    {
      changeId: 'firefox-72',
      kind: 'note',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The benefits of CSS individual transform properties are worthless if they can’t be used. Luckily, modern support for these properties is already quite good, with support in at least the latest version of all major browsers, being introduced to Chrome and Edge in v104, Safari 14.1, and Firefox 103.',
        },
      ],
    },
    {
      image: {
        alt: 'CSS individual transform properties support as of 20.8.2022 - Caniuse',
        src: browserSupportImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Building products for only the latest versions of major browsers, though, is often a fantasy rather than the reality of web development. But since the individual transform properties can be directly mapped to the legacy ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' values, a reliable fallback can be used for progressive enhancement.',
        },
      ],
    },
    {
      code: `.container {
    rotate: 80deg;
    scale: 1.5;
    translate: 50% 10%;

    @supports not (scale: 1) {
        // Use transform fallback if CSS individual transform properties are not supported
        transform: translate(50%, 10%) rotate(80deg) scale(1.5);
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
          text: 'By using the ',
        },
        {
          kind: 'code',
          text: '@supports',
        },
        {
          kind: 'text',
          text: ' query with the ',
        },
        {
          kind: 'code',
          text: 'not',
        },
        {
          kind: 'text',
          text: ' keyword, we’re able to prioritize the newer properties, only rendering the fallback in environments where it’s required. But be wary, because the ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property is dependent on the order of its values, fallbacks must be written with this in mind.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To make the process of writing fallbacks easier, an ',
        },
        {
          href: 'https://codepen.io/DanielYuschick/pen/NWYozPK',
          kind: 'link',
          label: 'SCSS Mixin for individual transform properties',
        },
        {
          kind: 'text',
          text: ' can be used to automate the fallback ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' property and the order of its values.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/NWYozPK',
      kind: 'embed',
      provider: 'codepen',
      title: 'An SCSS mixin for transform fallbacks',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Conclusion',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Transformations have long been a fundamental feature of CSS. Their interactions have defined the web as we know it today. With the introduction of individual transform properties, ',
        },
        {
          kind: 'code',
          text: 'rotate',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'scale',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'translate',
        },
        {
          kind: 'text',
          text: ', the boundaries of animations and transforms may be pushed further.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Where else may these properties be beneficial? Would you also like to see other ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: ' functions, like ',
        },
        {
          kind: 'code',
          text: 'skew',
        },
        {
          kind: 'text',
          text: ' and axis-specific functions, be moved to their own properties?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If nothing else, CSS individual transform properties have two key benefits:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'The introduction to transforms and animations may now be better for beginners',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'The ability to clean up existing transforms and animations',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: true,
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'And for these two reasons alone, individual transform properties are a welcomed shift to the CSS foundation.',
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
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/rotate',
              kind: 'link',
              label: 'Rotate',
            },
            {
              kind: 'text',
              text: ', ',
            },
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/scale',
              kind: 'link',
              label: 'Scale',
            },
            {
              kind: 'text',
              text: ' and ',
            },
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/translate',
              kind: 'link',
              label: 'Translate',
            },
            {
              kind: 'text',
              text: ' - MDN',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://caniuse.com/?search=rotate',
              kind: 'link',
              label: 'Rotate',
            },
            {
              kind: 'text',
              text: ', ',
            },
            {
              href: 'https://caniuse.com/?search=scale',
              kind: 'link',
              label: 'Scale',
            },
            {
              kind: 'text',
              text: ' and ',
            },
            {
              href: 'https://caniuse.com/?search=translate',
              kind: 'link',
              label: 'Translate',
            },
            {
              kind: 'text',
              text: ' - Caniuse',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://web.dev/css-individual-transform-properties/',
              kind: 'link',
              label:
                'Finer-grained control over CSS transforms with individual transform properties',
            },
            {
              kind: 'text',
              text: ' - Bramus & L. David Baron',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://webkit.org/blog/11420/css-individual-transform-properties/',
              kind: 'link',
              label: 'CSS individual transform properties',
            },
            {
              kind: 'text',
              text: ' - Antoine Quint',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://www.stefanjudis.com/blog/order-in-css-transformation-transform-functions-vs-individual-transforms/',
              kind: 'link',
              label: 'Order in CSS Transformations',
            },
            {
              kind: 'text',
              text: ' - Stefan Judis',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://codepen.io/DanielYuschick/pen/NWYozPK',
              kind: 'link',
              label: 'Individual transform properties SCSS Mixin',
            },
            {
              kind: 'text',
              text: ' - CodePen',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://codepen.io/collection/PYKbBa',
              kind: 'link',
              label: 'Individual transform properties Demos',
            },
            {
              kind: 'text',
              text: ' - CodePen',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2022-09-09',
  keyPoints: [
    'The rotate, scale and translate properties each change without redeclaring the rest.',
    'They always apply in the same order: translate, then rotate, then scale.',
    'They perform just as well as the transform property.',
    'Where they aren’t supported, @supports can fall back to transform.',
  ],
  publication: {
    href: 'https://blog.logrocket.com/deep-dive-css-individual-transform-properties/',
    name: 'LogRocket',
  },
  slug: 'a-deep-dive-into-css-individual-transform-properties',
  summary:
    'The individual rotate, scale and translate properties versus the legacy transform functions.',
  tags: ['css'],
  title: 'A deep dive into CSS individual transform properties',
  updates: [
    {
      changes: [
        {
          id: 'firefox-72',
          sources: [
            {
              href: 'https://web.dev/css-individual-transform-properties/',
              label:
                'Finer grained control over CSS transforms with individual transform properties',
            },
          ],
          text: [
            [
              { kind: 'text', text: 'Firefox has supported the individual ' },
              { kind: 'code', text: 'rotate' },
              { kind: 'text', text: ', ' },
              { kind: 'code', text: 'scale' },
              { kind: 'text', text: ' and ' },
              { kind: 'code', text: 'translate' },
              { kind: 'text', text: ' properties since version 72, not 103.' },
            ],
          ],
          title: 'Firefox support began in version 72',
        },
      ],
      date: '2026-12-15',
      isSignificant: false,
      summary:
        'Firefox has supported the individual transform properties since version 72.',
    },
  ],
} satisfies ArticleContent;
