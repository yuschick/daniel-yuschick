import designIteration01Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/design-iteration-01.jpeg';
import designIteration02Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/design-iteration-02.jpeg';
import designIteration03Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/design-iteration-03.jpeg';
import designIteration04Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/design-iteration-04.jpeg';
import designIteration05Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/design-iteration-05.jpeg';
import designIteration06Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/design-iteration-06.jpeg';
import modalIteration1Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/modal-iteration-1.jpeg';
import modalIteration2Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/modal-iteration-2.jpeg';
import modalIteration3Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/modal-iteration-3.jpeg';
import modalIteration41Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/modal-iteration-4-1.jpeg';
import modalIteration42Image from '@portfolio-assets/articles/the-key-to-good-component-design-is-selfishness/modal-iteration-4-2.jpeg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/the-key-to-good-component-design-is-selfishness.md` (0ab96aa). */
export const theKeyToGoodComponentDesignIsSelfishness = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'QUICK SUMMARY ↬',
        },
        {
          kind: 'text',
          text: ' When translating components from design to development, it’s common to find properties that relate to the content and not to the component itself. This considerate approach to component design creates complicated props, steeper learning curves and eventual technical debt. However, the key to avoiding these pitfalls is selfish, or self-interested, component design.',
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
          text: 'When developing a new feature, what determines whether an existing component will work or not? And when a component doesn’t work, what exactly does that mean?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Does the component functionally not do what it’s expected to do, like a tab system that doesn’t switch to the correct panel? Or is it too rigid to support the designed content, such as a button with an icon after the content instead of before it? Or perhaps it’s too pre-defined and structured to support a slight variant, like a modal that always had a header section, now requiring a variant without one?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Such is life of a component. All too often, they’re built for a narrow objective, then hastily extended for minor one-off variations again and again until it no longer ',
        },
        {
          kind: 'emphasis',
          text: 'works',
        },
        {
          kind: 'text',
          text: '. At which point, a new component is created, and the technical debt grows, the onboarding learning curve becomes steeper and the maintainability of the codebase is more challenging.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Is this simply the inevitable lifecycle of a component? Or can this situation be averted? And, most importantly, if it ',
        },
        {
          kind: 'emphasis',
          text: 'can',
        },
        {
          kind: 'text',
          text: ' be averted, how?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Selfishness. Or perhaps, self interest. Better yet, maybe a little of bit of both.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Far too often components are far too considerate. Too considerate of one another and, especially, too considerate of their own content. In order to create components that scale with a product, the name of the game is self-interest bordering on selfishness—cold-hearted, narcissistic, the-world-revolves-around-me selfishness.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This article isn’t going to settle the centuries-old debate about the line between self-interest and selfishness. Frankly, I’m not qualified to take part in any philosophical debate. However, what this article ',
        },
        {
          kind: 'emphasis',
          text: 'is',
        },
        {
          kind: 'text',
          text: ' going to do is demonstrate how building selfish components is in the best interest of every other component, designer, developer and person consuming your content. In fact, selfish components create so much good around them, you could almost say they’re selfless.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I don’t know 🤷‍♀️ Let’s look at some components and decide for ourselves.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Note: All code examples and demos in this article will be based around React and TypeScript. However, the concepts and patterns are framework agnostic.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The Consideration Iterations',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Perhaps, the best way to demonstrate a considerate component is by walking through the lifecycle of one. We’ll be able to see how they start small and functional, but become unwieldy once the design evolves. Each iteration backs the component further into a corner, until the design and needs of the product outgrow the capabilities of the component itself.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s consider the modest ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component. It’s deceptively complex and quite often trapped in the consideration pattern, and therefor, a great example to work through.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Iteration 1',
    },
    {
      image: {
        alt: 'A sample button design with two color variations.',
        src: designIteration01Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While these sample designs are quite barebones, like not showing various ',
        },
        {
          kind: 'code',
          text: ':hover',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: ':focus',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'disabled',
        },
        {
          kind: 'text',
          text: ' states, they do showcase a simple button with two color themes.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'At first glance, it’s possible the resulting ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component could be as barebones as the design.',
        },
      ],
    },
    {
      code: `// First extend native HTML button attributes like onClick and disabled from React
type ButtonProps = React.ComponentPropsWithoutRef<'button'> & {
    text: string;
    theme: 'primary' | 'secondary';
};

<Button onClick={someFunction} text="Add to cart" theme="primary" />;`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s possible, and perhaps even likely, that we’ve all seen a ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component like this. Maybe we’ve even made one like it ourselves. Some of the naming may be different, but the props, or the API of the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ', are roughly the same.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In order to meet the requirements of the design, the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' defines props for the ',
        },
        {
          kind: 'code',
          text: 'theme',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'text',
        },
        {
          kind: 'text',
          text: '. This first iteration works and meets the current needs of both the design and the product.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, the current needs of the design and product are rarely the final needs. When the next design iterations are created, the ',
        },
        {
          kind: 'emphasis',
          text: 'Add to cart',
        },
        {
          kind: 'text',
          text: ' button now requires an icon.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Iteration 2',
    },
    {
      image: {
        alt: 'A sample button design with multiple colors and new icon variant.',
        src: designIteration02Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After validating the UI of the product, it was decided that adding an icon to the ',
        },
        {
          kind: 'emphasis',
          text: 'Add to cart',
        },
        {
          kind: 'text',
          text: ' button would be beneficial. The designs explain, though, that not every button will include an icon.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Returning to our ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component, its props can be extended with an optional ',
        },
        {
          kind: 'code',
          text: 'icon',
        },
        {
          kind: 'text',
          text: ' prop which maps to the name of an icon to conditionally render.',
        },
      ],
    },
    {
      code: `type ButtonProps = {
    theme: 'primary' | 'secondary';
    text: string;
    icon?: 'cart' | '...all-other-potential-icon-names';
};

<Button theme="primary" onClick={someFunction} text="Add to cart" icon="cart" />;`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Whew! Crisis averted.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the new ',
        },
        {
          kind: 'code',
          text: 'icon',
        },
        {
          kind: 'text',
          text: ' prop, the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' can now support variants with or without an icon. Of course, this assumes the icon will always be shown at the end of the text. Which, to the surprise of nobody, is not the case when the next iteration is designed.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Iteration 3',
    },
    {
      image: {
        alt: 'A sample button design which includes a third color variation.',
        src: designIteration03Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The previous ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component implementation included the icon at the text’s end, but the new designs require an icon to optionally be placed at the start of the text. The single ',
        },
        {
          kind: 'code',
          text: 'icon',
        },
        {
          kind: 'text',
          text: ' prop will no longer fit the needs of the latest design requirements.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There are a few different directions that can be taken for meeting this new product requirement. Maybe an ',
        },
        {
          kind: 'code',
          text: 'iconPosition',
        },
        {
          kind: 'text',
          text: ' prop can be added to the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: '. But what if there comes a need to have an icon on both sides? Maybe our ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component can get ahead of this assumed requirement and make a few changes to the props.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The single ',
        },
        {
          kind: 'code',
          text: 'icon',
        },
        {
          kind: 'text',
          text: ' prop will no longer fit the needs of the product, so it’s removed. In its place, two new props are introduced, ',
        },
        {
          kind: 'code',
          text: 'iconAtStart',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'iconAtEnd',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      code: `type ButtonProps = {
    theme: 'primary' | 'secondary' | 'tertiary';
    text: string;
    iconAtStart?: 'cart' | '...all-other-potential-icon-names';
    iconAtEnd?: 'cart' | '...all-other-potential-icon-names';
};`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After refactoring the existing uses of ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' in the codebase to use the new props, another crisis is averted. Now, the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' has some flexibility. It’s all hardcoded and wrapped in conditionals within the component itself, but surely, what the UI doesn’t know can’t hurt it.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Up until this point, the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' icons have always been the same color as the text. Seems reasonable, and like a reliable default, but let’s throw a wrench into this well-oiled component by defining a variation with a contrasting color icon.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Iteration 4',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In order to provide a sense of feedback, this confirmation UI stage was designed to be shown temporarily when an item has been added to the cart successfully.',
        },
      ],
    },
    {
      image: {
        alt: 'A sample button design now with an icon of a different color.',
        src: designIteration04Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Maybe this is a time when the development team chooses to push back against the product requirements. But despite the push, the decision is made to move forward with providing color flexibility to ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' icons.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Again, multiple approaches can be taken for this. Maybe an ',
        },
        {
          kind: 'code',
          text: 'iconClassName',
        },
        {
          kind: 'text',
          text: ' prop is passed into the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' to have greater control over the icon’s appearance. But there are other product development priorities and, instead, a quick fix is done.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As a result, an ',
        },
        {
          kind: 'code',
          text: 'iconColor',
        },
        {
          kind: 'text',
          text: ' prop is added to the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      code: `type ButtonProps = {
    theme: 'primary' | 'secondary' | 'tertiary';
    text: string;
    iconAtStart?: 'cart' | '...all-other-potential-icon-names';
    iconAtEnd?: 'cart' | '...all-other-potential-icon-names';
    iconColor?: 'green' | '...other-theme-color-names';
};`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the quick fix in place, the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' icons can now be styled differently than the text. The UI can provide the designed confirmation, and the product can, once again, move forward.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Of course, as product requirements continue to grow and expand, so do their designs.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Iteration 5',
    },
    {
      image: {
        alt: 'A sample button design with only an icon as its content.',
        src: designIteration05Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the latest designs, the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' must now be used with only an icon. This can be done in a few different approaches, yet again, but all of them require some amount of refactoring.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Perhaps a new ',
        },
        {
          kind: 'code',
          text: 'IconButton',
        },
        {
          kind: 'text',
          text: ' component is created, duplicating all other button logic and styles into two places. Or maybe that logic and styles are centralized and shared across both components. However, in this example, the development team decides to keep all the variants in the same ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Instead, the ',
        },
        {
          kind: 'code',
          text: 'text',
        },
        {
          kind: 'text',
          text: ' prop is marked as optional. This could be as quick as marking it as optional in the props, but could require additional refactoring if there’s any logic expecting the ',
        },
        {
          kind: 'code',
          text: 'text',
        },
        {
          kind: 'text',
          text: ' to exist.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But then comes the question, if the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' is to have only an icon, which icon prop should be used? Neither ',
        },
        {
          kind: 'code',
          text: 'iconAtStart',
        },
        {
          kind: 'text',
          text: ' nor ',
        },
        {
          kind: 'code',
          text: 'iconAtEnd',
        },
        {
          kind: 'text',
          text: ' appropriately describe the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: '. Ultimately, it’s decided to bring the original ',
        },
        {
          kind: 'code',
          text: 'icon',
        },
        {
          kind: 'text',
          text: ' prop back, and use ',
        },
        {
          kind: 'emphasis',
          text: 'it',
        },
        {
          kind: 'text',
          text: ' for the icon-only variant.',
        },
      ],
    },
    {
      code: `type ButtonProps = {
    theme: 'primary' | 'secondary' | 'tertiary';
    iconAtStart?: 'cart' | '...all-other-potential-icon-names';
    iconAtEnd?: 'cart' | '...all-other-potential-icon-names';
    iconColor?: 'green' | '...other-theme-color-names';
    icon?: 'cart' | '...all-other-potential-icon-names';
    text?: string;
};`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' API is getting confusing. Maybe a few comments are left in the component to explain when and when not to use specific props, but the learning curve is growing steeper and the potential for error is increasing.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For example, without adding great complexity to the ',
        },
        {
          kind: 'code',
          text: 'ButtonProps',
        },
        {
          kind: 'text',
          text: ' type, there is no stopping a person from using the ',
        },
        {
          kind: 'code',
          text: 'icon',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'text',
        },
        {
          kind: 'text',
          text: ' props at the same time. This could either break the UI, or be resolved with greater conditional complexity within the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component itself. Additionally, the ',
        },
        {
          kind: 'code',
          text: 'icon',
        },
        {
          kind: 'text',
          text: ' prop can be used with either, or both, of the ',
        },
        {
          kind: 'code',
          text: 'iconAtStart',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'IconAtEnd',
        },
        {
          kind: 'text',
          text: ' props as well. Again, this could either break the UI or be resolved with even more layers of conditionals within the component.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Our beloved ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' has become quite unmanageable at this point. Hopefully, the product has reached a point of stability where no new changes or requirements will ever happen again. Ever.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Iteration 6',
    },
    {
      image: {
        alt: 'A sample button design with text content in different font formats.',
        src: designIteration06Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So much for never having anymore changes 🤦',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This next, and final, iteration of the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' is the proverbial straw that breaks the camel’s back. In the ',
        },
        {
          kind: 'emphasis',
          text: 'Add to cart',
        },
        {
          kind: 'text',
          text: ' button, if the current item is already in the cart, we want to show the quantity of which on the button. On the surface, this is a straight forward change of dynamically building the ',
        },
        {
          kind: 'code',
          text: 'text',
        },
        {
          kind: 'text',
          text: ' prop string. But the component breaks down because the current item count requires a different font weight and an underline. Because the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' accepts only a plain text string and no other child elements, the component no longer ',
        },
        {
          kind: 'emphasis',
          text: 'works',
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
          text: 'Would this design have broken the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' if this was the second iteration? Maybe not. The component and codebase were both much younger then. But the codebase has grown so much by this point that refactoring for this requirement is a mountain to climb.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is when one of the following things will likely happen.',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Do a much larger refactor to move the ',
            },
            {
              kind: 'code',
              text: 'Button',
            },
            {
              kind: 'text',
              text: ' away from a ',
            },
            {
              kind: 'code',
              text: 'text',
            },
            {
              kind: 'text',
              text: ' prop, to accepting ',
            },
            {
              kind: 'code',
              text: 'children',
            },
            {
              kind: 'text',
              text: '. Or accepting a component or markup as the ',
            },
            {
              kind: 'code',
              text: 'text',
            },
            {
              kind: 'text',
              text: ' value.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'The ',
            },
            {
              kind: 'code',
              text: 'Button',
            },
            {
              kind: 'text',
              text: ' is split into a separate ',
            },
            {
              kind: 'code',
              text: 'AddToCart',
            },
            {
              kind: 'text',
              text: ' button with an even more rigid API specific to this one use case. This also either duplicates any button logic and styles into multiple places, or extracts them into a centralized file to share everywhere.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'The ',
            },
            {
              kind: 'code',
              text: 'Button',
            },
            {
              kind: 'text',
              text: ' is deprecated and a ',
            },
            {
              kind: 'code',
              text: 'ButtonNew',
            },
            {
              kind: 'text',
              text: ' component is created, splitting the codebase, introducing technical debt, and increasing the onboarding learning curve.',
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
          text: 'Neither outcome is ideal.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So, where did the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component go wrong?',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Sharing Is Impairing',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What is the responsibility of an HTML ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' element exactly? Narrowing down this answer will shine light onto the issues facing the previous ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The responsibilities of the native HTML ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' element go no further than:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Display, without opinion, whatever content is passed into it',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Handle native functionality and attributes such as ',
            },
            {
              kind: 'code',
              text: 'onClick',
            },
            {
              kind: 'text',
              text: ' and ',
            },
            {
              kind: 'code',
              text: 'disabled',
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
          text: 'Yes, each browser has its own version of how a ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' element may look and display content, but CSS resets are often used to strip those opinions away. As a result, the ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' element boils down to little more than a functional container for triggering events.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The onus of formatting any content within the ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' isn’t the responsibility of the ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ', but of the content itself. The ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' shouldn’t care. The ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' should not share the responsibility of its content.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'The core issue with considerate component design is that component props define the content and not the component itself.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the previous ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component, the first major limitation was the ',
        },
        {
          kind: 'code',
          text: 'text',
        },
        {
          kind: 'text',
          text: ' prop. From the first iteration, a limitation was placed on the content of the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: '. While the ',
        },
        {
          kind: 'code',
          text: 'text',
        },
        {
          kind: 'text',
          text: ' prop fit with the designs at that stage, it immediately deviated from the two core responsibilities of the native HTML ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: '. It immediately forced the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' to be aware of and responsible for its content.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the following iterations, the icon was introduced. While it seemed reasonable to bake a conditional icon into the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ', doing so also deviated from the core ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' responsibilities. Doing so limited the use cases of the component. In later iterations, the icon needed to be available in different positions, and the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' props were forced to expand to style the icon.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When the component is responsible for the content it displays, it needs an API that can accommodate all content variations. Eventually, that API will break down because content will forever, and always, change.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Introducing The Me In Team',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There’s an adage used in all team sports—”there’s no I in team.” While this mindset is noble, some of the greatest individual athletes have embodied other ideas.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Michael Jordan had famously responded with his own perspective. ',
        },
        {
          kind: 'emphasis',
          text: '“There’s an I in win.”',
        },
        {
          kind: 'text',
          text: ' The late Kobe Bryant had a similar idea. ',
        },
        {
          kind: 'emphasis',
          text: '“There’s an M-E in [team].”',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Our original ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component was a team player. It shared the responsibility of its content until it reached the point of deprecation. How could the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' have avoided such constraints by embodying a ',
        },
        {
          kind: 'emphasis',
          text: '“M-E in team"',
        },
        {
          kind: 'text',
          text: ' attitude?',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Me, Myself And UI',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'When the component is responsible for the content it displays, it will break down because content will forever, and always, change.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'How would a selfish component design approach have changed our original ',
        },
        {
          kind: 'code',
          text: 'Button',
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
          text: 'Keeping the two core responsibilities of the HTML ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' element in mind, the structure of our ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component would have immediately been different.',
        },
      ],
    },
    {
      code: `// First extend native HTML button attributes like onClick and disabled from React
type ButtonProps = React.ComponentPropsWithoutRef<'button'> & {
    theme: 'primary' | 'secondary' | 'tertiary';
};

<Button onClick={someFunction} theme="primary">
    <span>Add to cart</span>
</Button>;`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By removing the original ',
        },
        {
          kind: 'code',
          text: 'text',
        },
        {
          kind: 'text',
          text: ' prop in lieu of limitless ',
        },
        {
          kind: 'code',
          text: 'children',
        },
        {
          kind: 'text',
          text: ', the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' is able to align with its core responsibilities. The ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' can now act as little more than a container for triggering events.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By moving the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' to its native approach of supporting child content, the various icon-related props are no longer required. An icon can now be rendered anywhere within the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' regardless of size and color. Perhaps the various icon-related props could be extracted into their own selfish ',
        },
        {
          kind: 'code',
          text: 'Icon',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      code: `<Button onClick={someFunction} theme="primary">
    <Icon name="cart" />
    <span>Add to cart</span>
</Button>`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the content-specific props removed from the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ', it can now do what all selfish characters do best, think about itself.',
        },
      ],
    },
    {
      code: `// First extend native HTML button attributes like onClick and disabled from React
type ButtonProps = React.ComponentPropsWithoutRef<'button'> & {
    size: 'sm' | 'md' | 'lg';
    theme: 'primary' | 'secondary' | 'tertiary';
    variant: 'ghost' | 'solid' | 'outline' | 'link';
};`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With an API specific to itself and independent content, the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' is now a maintainable component. The self-interest props keep the learning curve minimal and intuitive, while retaining great flexibility for various ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' use cases.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' icons can now be placed at either end of the content.',
        },
      ],
    },
    {
      code: `<Button onClick={someFunction} size="md" theme="primary" variant="solid">
    <Box display="flex" gap="2" alignItems="center">
        <span>Add to cart</span>
        <Icon name="cart" />
    </Box>
</Button>`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Or, a ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' could have only an icon.',
        },
      ],
    },
    {
      code: `<Button onClick={someFunction} size="sm" theme="secondary" variant="solid">
    <Icon name="cart" />
</Button>`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However a product may evolve over time, selfish component design improves the ability to evolve along with it. Let’s go beyond the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' and into the cornerstones of selfish component design.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The Keys to Selfish Design',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Much like when creating a fictional character, it’s best to show, not tell, the reader that they’re selfish. By reading about the character’s thoughts and actions, their personality and traits can be understood. Component design can take the same approach.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But how exactly do we show in a component’s design and use that it is selfish?',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'HTML Drives The Component Design',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Many times, components are built as direct abstractions of native HTML elements like a ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: 'img',
        },
        {
          kind: 'text',
          text: '. When this is the case, let the native HTML element drive the design of the component.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Specifically, if the native HTML element accepts children, the abstracted component should as well. Every aspect of a component that deviates from its native element is something that must be learned anew.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When our original ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component deviated from the native behavior of the ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' element by not supporting child content, it not only become rigid, but it required a mental model shift just to use the component.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There has been a lot of time and thought put into the structure and definitions of HTML elements. The wheel doesn’t need to be reinvented every time.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Children Fend For Themselves',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If you’ve ever read ',
        },
        {
          kind: 'emphasis',
          text: '“Lord of the Flies”,',
        },
        {
          kind: 'text',
          text: ' you know just how dangerous it can be when a group of children are forced to fend for themselves. However, in the case of selfish component design, we’ll be doing exactly that.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As shown in our original ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component, the more it tried to style its content, the more rigid and complicated it became. When we removed that responsibility, the component was able to do a lot more, but with a lot less.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Many elements are little more than semantic containers. It’s not often we expect a ',
        },
        {
          kind: 'code',
          text: 'section',
        },
        {
          kind: 'text',
          text: ' element to style its content. A ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' element is just a very specific type of semantic container. The same approach can apply when abstracting it to a component.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Components Are Singularly Focused',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Think of selfish component design as arranging a bunch of terrible first dates. A component’s props are like the conversation that is entirely focused on them and their immediate responsibilities.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '“How do I look?”',
        },
        {
          kind: 'text',
          text: ' Props need to feed the ego of the component. In our refactored ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' example, we did this with props like ',
        },
        {
          kind: 'code',
          text: 'size',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'theme',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'variant',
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
          kind: 'strong',
          text: 'What am I doing?',
        },
        {
          kind: 'text',
          text: ' A component should only be interested in what it and it alone, is doing. Again, in our refactored ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component, we do this with the ',
        },
        {
          kind: 'code',
          text: 'onClick',
        },
        {
          kind: 'text',
          text: ' prop. As far as the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' is concerned, if there’s another click event somewhere within its content, that’s the content’s problem. The ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' does. not. care.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'When and where am I going next?',
        },
        {
          kind: 'text',
          text: ' Any jet-setting traveler is quick to talk about their next destination. For components like modals, drawers and tooltips, when and where they’re going is just as gravely important. Components like these are not always rendered in the DOM. This means, that in addition to knowing how they look and what they do, they need to know when and where to be. In other words, this can be described with props like ',
        },
        {
          kind: 'code',
          text: 'isShown',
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
          text: '.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Composition Is King',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Some components, such as modals and drawers, can often contain different layout variations. For example, some modals will show a header bar while others do not. Some drawers may have a footer with a call to action. Others may have no footer at all.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Instead of defining each layout in a single ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: 'Drawer',
        },
        {
          kind: 'text',
          text: ' component with conditional props like ',
        },
        {
          kind: 'code',
          text: 'hasHeader',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: 'showFooter',
        },
        {
          kind: 'text',
          text: ', break the single component into multiple composable child components.',
        },
      ],
    },
    {
      code: `<Modal>
    <Modal.CloseButton />
    <Modal.Header> ... </Modal.Header>
    <Modal.Main> ... <Modal.Main>
</Modal>


<Drawer>
    <Drawer.Main> ... </Drawer.Main>
    <Drawer.Footer> ... </Drawer.Footer>
</Drawer>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By using component composition, each individual component can be as selfish as it wants to be, and used only when and where it’s needed. This keeps the root component’s API clean and can move many props to their specific child component.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s explore this, and the other keys to selfish component design, a bit more.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'You’re So Vain, You Probably Think This Code Is About You',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Perhaps the keys of selfish design make sense when looking back at the evolution of our ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component. Nevertheless, let’s apply them again to another commonly problematic component—the modal.',
        },
      ],
    },
    {
      image: [
        {
          alt: 'A modal design for editing the display name and email address of a profile.',
          src: modalIteration1Image,
        },
        {
          alt: 'A modal design for indicating a file has been uploaded successfully.',
          src: modalIteration2Image,
        },
        {
          alt: 'A modal design for displaying the friends of an account.',
          src: modalIteration3Image,
        },
      ],
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For this example, we have the benefit of foresight into the three different modal layouts. This will help steer the direction of our ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' while applying each key of selfish design along the way.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'First, let’s go over our mental model and break down the layouts of each design.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the ',
        },
        {
          kind: 'strong',
          text: 'Edit Profile',
        },
        {
          kind: 'text',
          text: ' modal, there are defined header, main and footer sections. There’s also a close button. In the ',
        },
        {
          kind: 'strong',
          text: 'Upload Successful',
        },
        {
          kind: 'text',
          text: ' modal, there’s a modified header with no close button and a hero-like image. The buttons in the footer are also stretched. Lastly, in the ',
        },
        {
          kind: 'strong',
          text: 'Friends',
        },
        {
          kind: 'text',
          text: ' modal, the close button returns, but now the content area is scrollable and there’s no footer.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So, what did we learn?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We learned that the header, main and footer sections are interchangeable. They may or may not exist in any given view. We also learned that the close button functions independently and is not tied to any specific layout or section.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Because our ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' can be comprised of interchangeable layouts and arrangements, that’s our sign to take a composable child component approach. This will allow us to plug and play pieces into the ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' as needed.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This approach allows us to very narrowly define the responsibilities of our root ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Conditionally render with any combination of content layouts',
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
          text: 'That’s it. So long as our ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' is just a conditionally-rendered container, it will never need to care about or be responsible for its content.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the core responsibility of our ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' defined, and the composable child component approach decided, let’s break down each composable piece and its role.',
        },
      ],
    },
    {
      head: [
        [
          {
            kind: 'strong',
            text: 'Component',
          },
        ],
        [
          {
            kind: 'strong',
            text: 'Role',
          },
        ],
      ],
      kind: 'table',
      rows: [
        [
          [
            {
              kind: 'code',
              text: '<Modal>',
            },
          ],
          [
            {
              kind: 'text',
              text: 'This is the entry point of the entire ',
            },
            {
              kind: 'code',
              text: 'Modal',
            },
            {
              kind: 'text',
              text: ' component. This container is responsible for when and where to render, how the modal looks, and what it does, like handle accessibility considerations.',
            },
          ],
        ],
        [
          [
            {
              kind: 'code',
              text: '<Modal.CloseButton />',
            },
          ],
          [
            {
              kind: 'text',
              text: 'An interchangeable ',
            },
            {
              kind: 'code',
              text: 'Modal',
            },
            {
              kind: 'text',
              text: ' child component that can be included only when needed. This component will work similarly to our refactored ',
            },
            {
              kind: 'code',
              text: 'Button',
            },
            {
              kind: 'text',
              text: ' component. It will be responsible for how it looks, where it’s shown, and what it does.',
            },
          ],
        ],
        [
          [
            {
              kind: 'code',
              text: '<Modal.Header>',
            },
          ],
          [
            {
              kind: 'text',
              text: 'The header section will be an abstraction of the native HTML ',
            },
            {
              kind: 'code',
              text: 'header',
            },
            {
              kind: 'text',
              text: ' element. It will be little more than a semantic container for any content, like headings or images, to be shown.',
            },
          ],
        ],
        [
          [
            {
              kind: 'code',
              text: '<Modal.Main>',
            },
          ],
          [
            {
              kind: 'text',
              text: 'The main section will be an abstraction of the native HTML ',
            },
            {
              kind: 'code',
              text: 'main',
            },
            {
              kind: 'text',
              text: ' element. It will be little more than a semantic container for any content.',
            },
          ],
        ],
        [
          [
            {
              kind: 'code',
              text: '<Modal.Footer>',
            },
          ],
          [
            {
              kind: 'text',
              text: 'The footer section will be an abstraction of the native HTML ',
            },
            {
              kind: 'code',
              text: 'footer',
            },
            {
              kind: 'text',
              text: ' element. It will be little more than a semantic container for any content.',
            },
          ],
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With each component and its role defined, we can start creating the props to support those roles and responsibilities.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Modal',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Earlier, we defined the barebones responsibility of the ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ', knowing when to conditionally render. This can be achieved using a prop like ',
        },
        {
          kind: 'code',
          text: 'isShown',
        },
        {
          kind: 'text',
          text: '. Therefor, we can use this props and whenever it’s ',
        },
        {
          kind: 'code',
          text: 'true',
        },
        {
          kind: 'text',
          text: ' the ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' and its content, will render.',
        },
      ],
    },
    {
      code: `type ModalProps = {
    isShown: boolean;
};

<Modal isShown={showModal}>...</Modal>;`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Any styling and positioning can be done with CSS in the ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' component directly. There’s no need to create specific props at this time.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Modal.CloseButton',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Given our previously refactored ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component, we know how the ',
        },
        {
          kind: 'code',
          text: 'CloseButton',
        },
        {
          kind: 'text',
          text: ' should work. Heck, we can even use our ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' to build our ',
        },
        {
          kind: 'code',
          text: 'CloseButton',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      code: `import { Button, ButtonProps } from 'components/Button';

export function CloseButton({ onClick, ...props }: ButtonProps) {
    return <Button {...props} onClick={onClick} variant="ghost" theme="primary" />;
}

<Modal>
    <Modal.CloseButton onClick={closeModal} />
</Modal>;`,
      kind: 'code',
      language: 'tsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Modal.Header, Modal.Main, Modal.Footer',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Each of the individual layout sections, ',
        },
        {
          kind: 'code',
          text: 'Modal.Header',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'Modal.Main',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'Modal.Footer',
        },
        {
          kind: 'text',
          text: ' can take direction from their HTML equivalents, ',
        },
        {
          kind: 'code',
          text: 'header',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'main',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'footer',
        },
        {
          kind: 'text',
          text: '. Each of these elements support any variation of child content, and therefor, our components will do the same.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There are no special props needed. They serve only as semantic containers.',
        },
      ],
    },
    {
      code: `<Modal>
    <Modal.CloseButton onClick={closeModal} />
    <Modal.Header> ... </Modal.Header>
    <Modal.Main> ... </Modal.Main>
    <Modal.Footer> ... </Modal.Footer>
</Modal>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With our ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' component and its child component defined, let’s see how they can be used interchangeably to create each of the three designs.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Note: The full markup and styles are not shown as to not take away from the core takeaways.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Edit Profile Modal',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the ',
        },
        {
          kind: 'strong',
          text: 'Edit Profile',
        },
        {
          kind: 'text',
          text: ' modal, we use each of the ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' components. However, each is used only as a container that styles and positions itself. This is why we haven’t included a ',
        },
        {
          kind: 'code',
          text: 'className',
        },
        {
          kind: 'text',
          text: ' prop for them. Any content styling should be handled by the content itself, not our container components.',
        },
      ],
    },
    {
      code: `<Modal>
    <Modal.CloseButton onClick={closeModal} />

    <Modal.Header>
        <h1>Edit Profile</h1>
    </Modal.Header>

    <Modal.Main>
        <div className="modal-avatar-selection-wrapper"> ... </div>
        <form className="modal-profile-form"> ... </form>
    </Modal.Main>

    <Modal.Footer>
        <div className="modal-button-wrapper">
            <Button onClick={closeModal} theme="tertiary">
                Cancel
            </Button>
            <Button onClick={saveProfile} theme="secondary">
                Save
            </Button>
        </div>
    </Modal.Footer>
</Modal>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Upload Successful Modal',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Like in the previous example, the ',
        },
        {
          kind: 'strong',
          text: 'Upload Successful',
        },
        {
          kind: 'text',
          text: ' modal uses its components as opinionless containers. The styling for the content is handled by the content itself. Perhaps this means the buttons could be stretched by the ',
        },
        {
          kind: 'code',
          text: 'modal-button-wrapper',
        },
        {
          kind: 'text',
          text: ' class, or we could add a ',
        },
        {
          kind: 'emphasis',
          text: '“how do I look?”',
        },
        {
          kind: 'text',
          text: ' prop, like ',
        },
        {
          kind: 'code',
          text: 'isFullWidth',
        },
        {
          kind: 'text',
          text: ', to the ',
        },
        {
          kind: 'code',
          text: 'Button',
        },
        {
          kind: 'text',
          text: ' component for a wider or full-width size.',
        },
      ],
    },
    {
      code: `<Modal>
    <Modal.Header>
        <img src="..." alt="..." />
        <h1>Upload Successful</h1>
    </Modal.Header>

    <Modal.Main>
        <p> ... </p>
        <div className="modal-copy-upload-link-wrapper"> ... </div>
    </Modal.Main>

    <Modal.Footer>
        <div className="modal-button-wrapper">
            <Button onClick={closeModal} theme="tertiary">
                Skip
            </Button>
            <Button onClick={saveProfile} theme="secondary">
                Save
            </Button>
        </div>
    </Modal.Footer>
</Modal>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Friends Modal',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Lastly, our ',
        },
        {
          kind: 'strong',
          text: 'Friends',
        },
        {
          kind: 'text',
          text: ' modal does away with the ',
        },
        {
          kind: 'code',
          text: 'Modal.Footer',
        },
        {
          kind: 'text',
          text: ' section. Here, it may be enticing to the define the overflow styles on ',
        },
        {
          kind: 'code',
          text: 'Modal.Main',
        },
        {
          kind: 'text',
          text: ' but that is extending the container’s responsibilities to its content. Instead, handling those styles is better suited in the ',
        },
        {
          kind: 'code',
          text: 'modal-friends-wrapper',
        },
        {
          kind: 'text',
          text: ' class.',
        },
      ],
    },
    {
      code: `<Modal>
    <Modal.CloseButton onClick={closeModal} />

    <Modal.Header>
        <h1>AngusMcSix's Friends</h1>
    </Modal.Header>

    <Modal.Main>
        <div className="modal-friends-wrapper">
            <div className="modal-friends-friend-wrapper"> ... </div>
            <div className="modal-friends-friend-wrapper"> ... </div>
            <div className="modal-friends-friend-wrapper"> ... </div>
        </div>
    </Modal.Main>
</Modal>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With a selfishly designed ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' component, we can accommodate evolving and changing designs with flexible and tightly scoped components.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Next Modal Evolutions',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Given all that we’ve covered, let’s throw around some hypotheticals regarding our ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' and how it may evolve. How would ',
        },
        {
          kind: 'emphasis',
          text: 'you',
        },
        {
          kind: 'text',
          text: ' approach these design variations?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A design requires a fullscreen modal. How would you adjust the ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' to accommodate a fullscreen variation?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Another design is for a 2-step registration process. How could the ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' accommodate this type of design and functionality?',
        },
      ],
    },
    {
      image: [
        {
          alt: 'A modal design showing step one of completing an account registration.',
          src: modalIteration41Image,
        },
        {
          alt: 'A modal design showing step two of completing an account registration.',
          src: modalIteration42Image,
        },
      ],
      kind: 'image',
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
          text: 'Components are the workhorses of modern web development. A greater importance continues to be placed on component libraries, either standalone or as part of a design system. With how fast the web moves, having components that are accessible, stable and resilient is absolutely critical.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Unfortunately, components are often built to do too much. They are built to inherit the responsibilities and concerns of their content and surroundings. So many patterns that apply this level of consideration break down further each iteration until a component no longer ',
        },
        {
          kind: 'emphasis',
          text: 'works',
        },
        {
          kind: 'text',
          text: '. At which point, the codebase splits, more technical debt is introduced and inconsistencies creep into the UI.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If we break a component down to its core responsibilities, and build an API of props that only define those responsibilities, without consideration of content inside of or around the component, we build components that can be resilient to change. This selfish approach to component design ensures a component is only responsible for itself, and not its content. Treating components as little more than semantic containers means content can change or even move between containers without effect. The less considerate a component is about its content and its surroundings, the better for everybody. Better for the content that will forever change. Better for the consistency of the design and UI which in turn is better for the people consuming that changing content. And, lastly, better for the developers using the components.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The key to good component design is selfishness. Being a considerate team player is the responsibility of the developer.',
        },
      ],
    },
  ],
  date: '2023-01-20',
  publication: {
    href: 'https://www.smashingmagazine.com/2023/01/key-good-component-design-selfishness/',
    name: 'Smashing Magazine',
  },
  relatedTalk: 'building-better-components',
  slug: 'the-key-to-good-component-design-is-selfishness',
  summary:
    'Components break when they take responsibility for their content. “Selfish” components, with APIs limited to their own behavior, stay flexible.',
  tags: ['design-systems', 'react'],
  title: 'The Key To Good Component Design Is Selfishness',
} satisfies ArticleContent;
