import image0Tl0dsa8pj57io0sjImage from '@portfolio-assets/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components/0-tl0dsa8pj57io0sj.gif';
import codeSnippet1Image from '@portfolio-assets/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components/code-snippet-1.png';
import codeSnippet2Image from '@portfolio-assets/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components/code-snippet-2.png';
import codeSnippet3Image from '@portfolio-assets/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components/code-snippet-3.png';
import codeSnippet4Image from '@portfolio-assets/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components/code-snippet-4.png';
import codeSnippet5Image from '@portfolio-assets/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components/code-snippet-5.png';
import codeSnippet6Image from '@portfolio-assets/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components/code-snippet-6.png';
import codeSnippet7Image from '@portfolio-assets/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components/code-snippet-7.png';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/avoiding-common-theming-pitfalls-with-react-and-styled-components.md` (0ab96aa). */
export const avoidingCommonThemingPitfallsWithReactAndStyledComponents = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "It's no secret that as products expand and development teams grow or change over, codebases begin to suffer from styling inconsistencies. Whether it be with element sizes, colors, or general 'magic numbers' littering the files, there are common approaches to minimizing these issues. While some products justify being split into a standalone component library, I want to look at the ones that need only a solid theme at its base to be the source of styling truth.",
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'strong',
            text: 'Note:',
          },
          {
            kind: 'text',
            text: ' While this article will focus on React projects using ',
          },
          {
            href: 'https://styled-components.com/',
            kind: 'link',
            label: 'Styled Components',
          },
          {
            kind: 'text',
            text: ', a lot of these challenges and approaches are technology agnostic and applicable across most frontend stacks.',
          },
        ],
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Theming',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Regardless of how a project consumes its theme, whether through a provider, by importing various theme objects, or by custom properties on the project's ",
        },
        {
          kind: 'code',
          text: ':root',
        },
        {
          kind: 'text',
          text: ", the themes themselves are often quite similar. It's common to store theme data in a single file, one per theme, and while this itself isn't a major pitfall, it does have inherent risks --- risks that we'll cover later.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Goals',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Before building our theme, let's take a step back and think about two things, ",
        },
        {
          kind: 'strong',
          text: '1)',
        },
        {
          kind: 'text',
          text: ' the goals of a theme and, ',
        },
        {
          kind: 'strong',
          text: '2)',
        },
        {
          kind: 'text',
          text: ' the pain points of using themes in the past.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With these in mind, my approach to theming aims to:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Simplify the learning curve when stepping into a new codebase',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Make reading and writing styles quicker and more intuitive',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: "Define a versatile naming convention that's relevant across themes",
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
          text: "Admittedly, these are abstract and somewhat subjective goals that are difficult to quantify, but as we move ahead and look at four frequent components of a theme, I'll try to make clear how certain approaches meet these goals.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's go.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Color Naming & Organization',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: "We lose time figuring out if a HEX code is lightDarkGrey or darkLightGrey and we're all worse off because of it.",
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Naming is always considered as one of the most difficult parts of development and naming colors in a theme is no exception.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'The Pitfall(s)',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "There are a few common ways I've seen colors named in themes and each have their pitfalls.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Generic Color Descriptions',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When naming colors with generic color descriptions, like ',
        },
        {
          kind: 'code',
          text: 'grey',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'blue',
        },
        {
          kind: 'text',
          text: ", a theme quickly becomes a mishmash of difficult-to-understand names. Several products I've worked on have included names like ",
        },
        {
          kind: 'code',
          text: 'lighterLightGrey',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'darkestDarkGrey',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'maroonRedDeep',
        },
        {
          kind: 'text',
          text: '. Naming becomes an immense challenge that is hard to scale and remember without always checking.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'CSS Color Keywords',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Using the CSS color keywords like ',
        },
        {
          kind: 'code',
          text: 'honeydew',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'lightseagreen',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'orangered',
        },
        {
          kind: 'text',
          text: " can seem like an uncomplicated way to keep names distinct, and admittedly, it does. However, for me personally, I struggle with all the different names as it's a lot to remember. I mean, I don't even know what color a honeydew is.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Another area this method breaks down, as does the generic color descriptions approach, is when themes change. In a light theme, ',
        },
        {
          kind: 'code',
          text: 'honeydew',
        },
        {
          kind: 'text',
          text: ' will be just that, but once the theme is switched to dark, ',
        },
        {
          kind: 'code',
          text: 'honeydew',
        },
        {
          kind: 'text',
          text: ' may now refer to a value that is not, in fact, ',
        },
        {
          kind: 'code',
          text: 'honeydew',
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
      text: 'Purpose-Based Naming',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Lastly, another naming convention I have often seen is the purpose- or function-based naming like ',
        },
        {
          kind: 'code',
          text: 'headerBackground',
        },
        {
          kind: 'text',
          text: '. This is generally fine until the design requires that same ',
        },
        {
          kind: 'code',
          text: 'headerBackground',
        },
        {
          kind: 'text',
          text: " color to be used on button text. It's possible to create a ",
        },
        {
          kind: 'code',
          text: 'buttonText',
        },
        {
          kind: 'text',
          text: " color with the same value, and isn't the worst thing that could be done, but reading and writing the button text color as ",
        },
        {
          kind: 'code',
          text: 'headerBackground',
        },
        {
          kind: 'text',
          text: " doesn't feel right, and creates conflicts of purpose as soon as one or the other needs to change.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'My Approach',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Back in the day, I got into frontend development by way of design. I'm used to creating styleguides and defining color palettes. When doing so, and even when reviewing styleguides since, many designers break their colors into groups, like ",
        },
        {
          kind: 'code',
          text: 'core',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'accent',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'aux',
        },
        {
          kind: 'text',
          text: '. Each group generally consists of a handful of colors. Some more. Some less.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "If the designers divide the mental model of their color palette, why shouldn't we consider doing the same?",
        },
      ],
    },
    {
      image: {
        alt: 'An example of color naming in themes',
        src: codeSnippet1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Of course, it ',
        },
        {
          kind: 'emphasis',
          text: 'is',
        },
        {
          kind: 'text',
          text: ' possible to combine approaches. For example, brand colors rarely change between light and dark modes, so those colors can be nested with generic or keyword names, while the other groups retain the ',
        },
        {
          kind: 'code',
          text: 'primary/secondary',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'positive/negative',
        },
        {
          kind: 'text',
          text: ' naming conventions.',
        },
      ],
    },
    {
      image: {
        alt: 'An example of combining color naming approaches',
        src: codeSnippet2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "While this approach isn't perfect---it still requires a lot to remember, and is difficult to expand beyond ",
        },
        {
          kind: 'code',
          text: 'tertiary',
        },
        {
          kind: 'text',
          text: ' ---I find that the naming patterns and flexibility across themes keeps code consistent to read and write.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Naming Convention Pattern:',
        },
        {
          kind: 'text',
          text: ' By nesting color groups, names are scoped and can be repeated to create a consistent naming pattern.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Theme-Agnostic Naming:',
        },
        {
          kind: 'text',
          text: ' Lastly, when changing between themes, the naming convention holds. Whether the overall theme is ',
        },
        {
          kind: 'code',
          text: 'light',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: 'dark',
        },
        {
          kind: 'text',
          text: ', the ',
        },
        {
          kind: 'code',
          text: 'CancelButton',
        },
        {
          kind: 'text',
          text: ' background color will read as the same theme-agnostic value.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Decent Readability:',
        },
        {
          kind: 'text',
          text: ' While using variables this way can become verbose, I believe the tradeoffs for readability and writability(?) are worthwhile.',
        },
      ],
    },
    {
      image: {
        alt: 'An example showing scoped color naming in use',
        src: codeSnippet3Image,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Font Sizes',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Design tools provide font sizes in ',
          },
          {
            kind: 'code',
            text: 'px',
          },
          {
            kind: 'text',
            text: ', but the frontend assigns ',
          },
          {
            kind: 'code',
            text: 'rem',
          },
          {
            kind: 'text',
            text: ' values to arbitrary t-shirt sizes. What?',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The importance of consistent font sizes can rarely be overstated. Font sizes can visually create a data hierarchy at a glance where our peripheral vision assigns importance to content long before we start to read it. Inconsistencies in font sizes can disrupt that visual flow, and pull attention away from where it should be.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The Pitfall(s)',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Naming values for font sizes is difficult by itself, but when this is paired with converting between value units, this becomes a painful aspect of theming.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'A Beautiful Mind Required',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When reviewing designs in tools like InVision, font sizes are often provided with a ',
        },
        {
          kind: 'code',
          text: 'px',
        },
        {
          kind: 'text',
          text: ' value. However, our frontends usually size fonts with a more dynamic unit like ',
        },
        {
          kind: 'code',
          text: 'rem',
        },
        {
          kind: 'text',
          text: '. But then those ',
        },
        {
          kind: 'code',
          text: 'rem',
        },
        {
          kind: 'text',
          text: ' values are assigned to arbitrary shirt sizes that have no real relation to the value they represent.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So as a developer, I have to take a ',
        },
        {
          kind: 'code',
          text: 'px',
        },
        {
          kind: 'text',
          text: ' value, divide that by our base site value to determine the ',
        },
        {
          kind: 'code',
          text: 'rem',
        },
        {
          kind: 'text',
          text: ' equivalent, and then match that to the appropriate shirt size variable name in the theme.',
        },
      ],
    },
    {
      image: {
        alt: 'Stephan A. Smith shaking his head, confused, with math symbols floating around his head.',
        src: image0Tl0dsa8pj57io0sjImage,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'My Approach',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I've done the t-shirt sizes many times. I've tried functional naming like ",
        },
        {
          kind: 'code',
          text: 'headline',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: 'subtitle',
        },
        {
          kind: 'text',
          text: ', but naming has always been the ',
        },
        {
          kind: 'emphasis',
          text: 'second',
        },
        {
          kind: 'text',
          text: ' part of the problem. The ',
        },
        {
          kind: 'emphasis',
          text: 'first',
        },
        {
          kind: 'text',
          text: ' has always been converting from ',
        },
        {
          kind: 'code',
          text: 'px',
        },
        {
          kind: 'text',
          text: ' to ',
        },
        {
          kind: 'code',
          text: 'rem',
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
          text: 'So I wanted to address the problem there.',
        },
      ],
    },
    {
      image: {
        alt: 'An example of a theme font size function',
        src: codeSnippet4Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Because design tools often provide their font sizes in ',
        },
        {
          kind: 'code',
          text: 'px',
        },
        {
          kind: 'text',
          text: ', I wanted to start there. How can we minimize the time spent trying to use the theme itself? By creating a theme function that accepts a font size in ',
        },
        {
          kind: 'code',
          text: 'px',
        },
        {
          kind: 'text',
          text: ' and returns the ',
        },
        {
          kind: 'code',
          text: 'rem',
        },
        {
          kind: 'text',
          text: ' value we reduce the amount of mental hurdles needed to write these styles.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Sure, this approach as is doesn't enforce a theme. What's to prevent somebody from entering any value they want? TypeScript or PropTypes is what. A type can be written for the ",
        },
        {
          kind: 'code',
          text: 'fontSize',
        },
        {
          kind: 'text',
          text: ' theme function to ensure only defined theme values are used. Or go a step further with an ',
        },
        {
          kind: 'code',
          text: 'enum',
        },
        {
          kind: 'text',
          text: ' so values can be auto-completed and seen while writing.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'No more converting to ',
        },
        {
          kind: 'code',
          text: 'rem',
        },
        {
          kind: 'text',
          text: '. No more arbitrary shirt sizes like ',
        },
        {
          kind: 'code',
          text: 'xs',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'xxxxl',
        },
        {
          kind: 'text',
          text: ". Just a typed function that let's us work with what we have from the first step.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Spacing Values',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: "Developers don't know how big the ",
          },
          {
            kind: 'code',
            text: 'medium',
          },
          {
            kind: 'text',
            text: ' and ',
          },
          {
            kind: 'code',
            text: 'large',
          },
          {
            kind: 'text',
            text: ' sizes are, they just know they need something in between.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Similarly to font sizes, spacing values often follow a shirt size pattern. While conceptually the values ',
        },
        {
          kind: 'code',
          text: 'sm',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'xl',
        },
        {
          kind: 'text',
          text: " mean different things, we don't exactly know ",
        },
        {
          kind: 'emphasis',
          text: 'what',
        },
        {
          kind: 'text',
          text: ' they mean. If the design calls for a top margin of ',
        },
        {
          kind: 'code',
          text: '16px',
        },
        {
          kind: 'text',
          text: ', how can I remember every spacing size variable to know the right one to use?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "In short, I can't.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'My Approach',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Instead of remembering every spacing variable and value, I set out to remember only one; the base.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Many designs work within multiplications of a single base value, such as 8. All spacing throughout the product will be relative to that one base value. So once a developer knows that, they should be able to use the theme's spacing.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Since the pitfalls here are similar to those of font sizes, my approach is similar as well.',
        },
      ],
    },
    {
      image: {
        alt: 'An example of a spacing theme function',
        src: codeSnippet5Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Popular CSS frameworks like ',
        },
        {
          href: 'https://tailwindcss.com/',
          kind: 'link',
          label: 'Tailwind CSS',
        },
        {
          kind: 'text',
          text: ' use a similar approach. Define a base value, then use a class like ',
        },
        {
          kind: 'code',
          text: 'mt-4',
        },
        {
          kind: 'text',
          text: ' to create spacing relative to that base.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Also like the font sizes approach, this function is prone to exploiting and breaking theme conventions. This is why I type the ',
        },
        {
          kind: 'code',
          text: 'value',
        },
        {
          kind: 'text',
          text: ' options to values between ',
        },
        {
          kind: 'code',
          text: '0.5',
        },
        {
          kind: 'text',
          text: ' -',
        },
        {
          kind: 'code',
          text: '10',
        },
        {
          kind: 'text',
          text: ' by increments of ',
        },
        {
          kind: 'code',
          text: '0.5',
        },
        {
          kind: 'text',
          text: ". Once a developer knows the base value of the product is 8, they'll know how to use the theme when the design calls for ",
        },
        {
          kind: 'code',
          text: '16px',
        },
        {
          kind: 'text',
          text: ', just as easily as ',
        },
        {
          kind: 'code',
          text: '4px',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: '44px',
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
      text: 'Multiple Themes & Variations',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'In a single file, making a manual change is fine. In multiple files, making a manual change is automatically dangerous.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I've certainly been there. Maybe you have, too. There are multiple theme files, one for a light mode, another dark, and a third for a high contrast mode and a feature calls for a new font size to be added. So you add it, but in the light theme only, and forget about the others.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, what happens when a person uses that feature in dark mode?',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'My Approach',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is where combining theme data becomes helpful. For the same reasons I keep all of my i18n values together, I keep my theme values together using the ',
        },
        {
          href: 'https://github.com/styled-components/styled-theming',
          kind: 'link',
          label: 'Styled Theming',
        },
        {
          kind: 'text',
          text: ' library.',
        },
      ],
    },
    {
      image: {
        alt: 'An example of styled theming grouping theme variations',
        src: codeSnippet6Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When I build my i18n files, I keep my language text strings together so that at a glance, I can see what translations are missing or, so when changes inevitably happen, I can make them all in the same place. This logic has become a life saver and with Styled Theming, the same approach can be taken when building themes.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the example above, we define the values for both ',
        },
        {
          kind: 'code',
          text: 'light',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'dark',
        },
        {
          kind: 'text',
          text: ' modes in the same place, assigning their values to a theme key of ',
        },
        {
          kind: 'code',
          text: 'mode',
        },
        {
          kind: 'text',
          text: ". That way when we're using the ",
        },
        {
          kind: 'code',
          text: 'ThemeProvider',
        },
        {
          kind: 'text',
          text: ' to wrap our app, we pass in a ',
        },
        {
          kind: 'code',
          text: 'mode',
        },
        {
          kind: 'text',
          text: ' and the appropriate theme will be used.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This not only keeps our values in one place, it opens additional opportunities to create theme variations.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Variations',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Think about a product where the color mode and font sizing or spacing can be adjusted. Something like GMail which has compact views for spacing and plenty of color options. This could potentially require creating theme files for each possible variation, but again, with Styled Theming we can combine theme variations without excessive duplication.',
        },
      ],
    },
    {
      image: {
        alt: 'An example of theme variations',
        src: codeSnippet7Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Here, we can expand our other theme functions, like ',
        },
        {
          kind: 'code',
          text: 'space',
        },
        {
          kind: 'text',
          text: ', to also support variations. By passing these variations into the ',
        },
        {
          kind: 'code',
          text: 'ThemeProvider',
        },
        {
          kind: 'text',
          text: ' we can now accomplish great product personalization without multiple files recreating theme values over and over again, thus ensuring that when changes happen, they can happen safely in one place.',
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
          text: 'If there was a ',
        },
        {
          kind: 'emphasis',
          text: 'best',
        },
        {
          kind: 'text',
          text: ' way to handle naming and theming, we would likely learn that way and carry on. After seeing common pitfalls project after project, I wanted to take a step back and work on an approach that met my goals for a theme --- easy to step into and easy to read and write with versatile naming that carries through multiple themes and variations.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "This may not be the best approach for you or your product, and that's okay. We create themes to support personalization, and how we choose to build them is no different.",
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
              href: 'https://github.com/styled-components/styled-theming',
              kind: 'link',
              label: 'Styled Theming',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://styled-components.com/',
              kind: 'link',
              label: 'Styled Components',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2021-01-21',
  slug: 'avoiding-common-theming-pitfalls-with-react-and-styled-components',
  summary:
    'Simplify theme conventions to align development and design closely, ease scalability and reduce the learning curve for new developers.',
  title: 'Avoiding Common Theming Pitfalls with React and Styled Components',
} satisfies ArticleContent;
