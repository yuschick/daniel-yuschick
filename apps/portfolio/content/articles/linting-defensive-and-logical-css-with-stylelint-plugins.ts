import img1ExampleStylelintWarningsErrorsImage from '@portfolio-assets/articles/linting-defensive-and-logical-css-with-stylelint-plugins/img1-example-stylelint-warnings-errors.png';
import img2StylelintReportingErrorBackgroundRepeatRuleImage from '@portfolio-assets/articles/linting-defensive-and-logical-css-with-stylelint-plugins/img2-stylelint-reporting-error-background-repeat-rule.png';
import img3StylelintReportingCustomPropertyFallbackErrorImage from '@portfolio-assets/articles/linting-defensive-and-logical-css-with-stylelint-plugins/img3-stylelint-reporting-custom-property-fallback-error.png';
import img4IgnoreLintingCustomPropertiesThemeNamespaceImage from '@portfolio-assets/articles/linting-defensive-and-logical-css-with-stylelint-plugins/img4-ignore-linting-custom-properties-theme-namespace.png';
import img5StylelintReportingFlexWrappingErrorImage from '@portfolio-assets/articles/linting-defensive-and-logical-css-with-stylelint-plugins/img5-stylelint-reporting-flex-wrapping-error.png';
import img6StylelintReportingErrorVendorPrefixGroupingImage from '@portfolio-assets/articles/linting-defensive-and-logical-css-with-stylelint-plugins/img6-stylelint-reporting-error-vendor-prefix-grouping.png';
import img7StylelintReportingErrorUsePhysicalPropertiesValuesImage from '@portfolio-assets/articles/linting-defensive-and-logical-css-with-stylelint-plugins/img7-stylelint-reporting-error-use-physical-properties-values.png';
import img8StylelintReportingErrorUsePhysicalViewportUnitsImage from '@portfolio-assets/articles/linting-defensive-and-logical-css-with-stylelint-plugins/img8-stylelint-reporting-error-use-physical-viewport-units.png';

import type { ArticleContent } from './article.types';

/** Generated from the original on LogRocket. */
export const lintingDefensiveAndLogicalCssWithStylelintPlugins = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If you’ve blinked at all during the past few years, you’ve likely missed something new in CSS. Its evolution has been mind-blowing. While some features chip away at a reliance on JavaScript for common interactions, others look to update its core concept — the box model.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, as any language evolves, so do its best practices.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'CSS has always had its challenges. If you’ve seen a meme about centering a ',
        },
        {
          kind: 'code',
          text: 'div',
        },
        {
          kind: 'text',
          text: ', you probably understand. Though some shortcomings were due to developers not respecting the language enough to adequately learn it, others were of CSS itself.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Luckily, we’ve since moved on from the ',
        },
        {
          href: 'https://blog.logrocket.com/15-ways-implement-vertical-alignment-css/',
          kind: 'link',
          label: 'plight of centering elements',
        },
        {
          kind: 'text',
          text: ' to a new era of challenges.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Modern CSS has reshaped its box model with new properties and values to support the fluidity our UIs require. But this modernization has also introduced a range of “gotchas” that have inspired a set of defensive CSS best practices, all of which make you feel like you’re learning CSS for the first time all over again.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'How can we alleviate this learning curve while ensuring our styles follow the modern best practices? Linting.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the world of JavaScript, linting is such a requirement that many tools — like Vue CLI and Create React App — include ESLint by default with a new project. While linting in CSS is not quite as ubiquitous as this, there’s a reliable library looking to change that: Stylelint.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this article, we’ll explore using Stylelint plugins to help us adopt and enforce defensive and logical CSS practices.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Check out ',
        },
        {
          href: 'https://codepen.io/collection/bNkPRB',
          kind: 'link',
          label: 'this CodePen collection',
        },
        {
          kind: 'text',
          text: ' to interact with the demos we will cover later on.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Using Stylelint for linting in CSS',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Stylelint is “a mighty CSS linter that helps you avoid errors and enforce conventions.” In other words, what ESLint is for JavaScript, Stylelint is for CSS — and not only CSS, but also other ',
        },
        {
          href: 'https://blog.logrocket.com/the-definitive-guide-to-scss/',
          kind: 'link',
          label: 'styling syntaxes like SCSS',
        },
        {
          kind: 'text',
          text: ' and Less. Pretty much, if PostCSS can do it, Stylelint can lint it.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By default, Stylelint provides a wealth of rules and options to fit most coding styles. But we all have our own nuanced preferences. In these cases where the default ruleset of Stylelint isn’t enough, there’s a wide ecosystem of plugins to install. And much like ESLint, herein lies the true power of Stylelint.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this article, we will create a project with Stylelint to show how it can enforce modern CSS best practices and save us all from common mistakes. However, for a more in-depth look at Stylelint, I recommend reading ',
        },
        {
          href: 'https://blog.logrocket.com/using-stylelint-improve-lint-css-scss-sass/',
          kind: 'link',
          label: '“Level up your CSS linting using Stylelint”',
        },
        {
          kind: 'text',
          text: ' by Rob O’Leary.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Introducing our Stylelint demo',
    },
    {
      attribution: 'Bob Burns',
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: '“Don’t talk about it. Be about it.”',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'No words I write could showcase the benefits of using Stylelint more than actually using it. So let’s do exactly that.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s create a new project with Stylelint and test out some CSS linting. While we will use npm in this article, use Yarn if you wish. We will be working on this project for the remainder of the article.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Project setup',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s get started by opening a new terminal, creating a new directory, and initializing our new project:',
        },
      ],
    },
    {
      code: `/* Create the project directory */
mkdir stylelint-demo

/* Change directory into the new project */
cd stylelint-demo

/* Use npm to initialize a new project with all default values */
npm init -y`,
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Note that we are using the ',
        },
        {
          kind: 'code',
          text: '-y',
        },
        {
          kind: 'text',
          text: ' flag with ',
        },
        {
          kind: 'code',
          text: 'npm init',
        },
        {
          kind: 'text',
          text: ' to accept all the default values. Feel free to exclude this flag if you want to customize the project details.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, with our project created, we can open it in our code editor and get to work. But right now we only have a ',
        },
        {
          kind: 'code',
          text: 'package.json',
        },
        {
          kind: 'text',
          text: ' file. Before we can lint our CSS, we must first write some. Let’s create an ',
        },
        {
          kind: 'code',
          text: 'index.css',
        },
        {
          kind: 'text',
          text: ' file and paste some suspicious styles:',
        },
      ],
    },
    {
      code: `a {
  grid-template-areas:
    'a a'
    'b b b';
  colr: hsla(20deg, 10% 30%, 5%);
}

a {
  --Foo: 1rem;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'At a quick glance, this file may not cause any concern, especially when it’s a small part of a larger pull request. But next, we will add Stylelint to see what it thinks:',
        },
      ],
    },
    {
      code: 'npm init stylelint',
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When initializing a Stylelint project this way, it will install both the ',
        },
        {
          kind: 'code',
          text: 'stylelint',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'stylelint-config-standard',
        },
        {
          kind: 'text',
          text: ' packages. It will also create a base ',
        },
        {
          kind: 'code',
          text: '.stylelintrc.json',
        },
        {
          kind: 'text',
          text: ' configuration file, which will extend the standard settings.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, if we return to our ',
        },
        {
          kind: 'code',
          text: 'index.css',
        },
        {
          kind: 'text',
          text: ' file, Stylelint should report several errors:',
        },
      ],
    },
    {
      image: {
        alt: 'Example Of Stylelint Warnings And Errors',
        src: img1ExampleStylelintWarningsErrorsImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Note: If Stylelint is not reporting any errors, try running the following:',
        },
      ],
    },
    {
      code: 'npx stylelint "**/*.css"',
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Our file has errors for an invalid amount of grid columns, a mistyped property name, duplicate selectors, and irregular casing. Any of these issues could slip through the cracks of pull requests and testing, but Stylelint can prevent them from becoming bugs.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When we initialized this project, Stylelint installed and used its standard settings. While these settings can prevent a lot of problems, we can extend Stylelint further to enforce the modern best practices of defensive and logical CSS.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Exploring defensive CSS practices',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In late 2021, Ahmad Shadeed coined the term “Defensive CSS.” Since his original article, the methodology has expanded into a set of best practices for creating content-proof layouts.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As Ahmad describes it, “[Defensive CSS is] a set of CSS practices that designers and developers can use to write CSS that is future-proof, resulting in fewer bugs in user interfaces.”',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s explore a few of the many defensive CSS recommendations to see how they can make a product’s UI resilient to its variable content.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Background repeat',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When using background images, it’s easy to forget how they will behave on large screens. By default, background images will repeat. As a defensive habit, include a ',
        },
        {
          kind: 'code',
          text: 'background-repeat',
        },
        {
          kind: 'text',
          text: ' property on the container:',
        },
      ],
    },
    {
      code: `.container {
  background-image: url("./some-image.webp");

  /* Defensive CSS: Include background-repeat property */
  background-repeat: no-repeat;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Here’s how the result would look with and without defensive CSS:',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/poxeNaM',
      kind: 'embed',
      provider: 'codepen',
      title: 'Defensive CSS – Background Repeat',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Custom property fallbacks',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Using ',
        },
        {
          href: 'https://blog.logrocket.com/using-property-loosely-typed-css-custom-properties/',
          kind: 'link',
          label: 'custom properties in CSS',
        },
        {
          kind: 'text',
          text: ' has become quite common. But what’s not common is linting or pre-defining custom property names.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As a result, there’s no real certainty that a custom property exists at the time it’s used. Because of this, it’s a defensive habit to include fallback values for custom properties:',
        },
      ],
    },
    {
      code: `.container {
  display: grid;

  /* Defensive CSS: Include custom property fallback values */
  gap: var(--grid-spacing-default, 1em);
  background-color: var(--color-secondary, #8b3257);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'See the result with and without defensive CSS:',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/JjmWEbp',
      kind: 'embed',
      provider: 'codepen',
      title: 'Defensive CSS – Custom Property Fallbacks',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Flex wrapping',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Since ',
        },
        {
          href: 'https://blog.logrocket.com/css-flexbox-vs-css-grid/',
          kind: 'link',
          label: 'CSS Flexbox',
        },
        {
          kind: 'text',
          text: ' gained wide support, its most frequent issue concerns items overflowing their container. This is because, by default, flex items do not wrap to a new row when they reach the edge of their container.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To prevent this, and to ensure flex items wrap to new lines as needed, always include a ',
        },
        {
          kind: 'code',
          text: 'flex-wrap',
        },
        {
          kind: 'text',
          text: ' property on every flex container:',
        },
      ],
    },
    {
      code: `.container {
  display: flex;

  /* Defensive CSS: Force flex items to wrap when needed */
  flex-wrap: wrap;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Compare how flex containers look with and without defensive CSS:',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/vYVxmor',
      kind: 'embed',
      provider: 'codepen',
      title: 'Defensive CSS – Flex Wrapping',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Vendor prefix grouping',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s not a good practice to combine selectors for multiple vendors. If one selector fails, the entire selector will fail, and none of the styles will be applied. As a defensive habit, split all vendor-prefixed selectors into their own declaration:',
        },
      ],
    },
    {
      code: `/* Defensive CSS: Split vendor-prefixed selectors into own declarations */
::-webkit-input-placeholder {
  color: var(--color-core-secondary);
}

::-moz-placeholder {
  color: var(--color-core-secondary);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Here’s the result with and without defensive CSS:',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/abRJwaG',
      kind: 'embed',
      provider: 'codepen',
      title: 'Defensive CSS – Vendor Prefix Grouping',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The goal of defensive CSS is to ensure UIs are resilient to changing content. However, these four examples are just a fraction of the recommended approaches. It can be overwhelming to keep every best practice in mind.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is where Stylelint plugins can offload that cognitive burden.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Linting defensive CSS with Stylelint',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Stylelint and linting in general do so much heavy lifting for us. Without them, we’d be left to remember every detail, property, value, and formatting rule there is. I don’t know about you, but for me, that’s just unrealistic.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Each defensive CSS pattern we try to remember is an additional cognitive load to carry. Luckily, we can extend Stylelint to remember some of these rules for us. To do this, we will install ',
        },
        {
          kind: 'code',
          text: '[stylelint-plugin-defensive-css](https://github.com/yuschick/stylelint-plugin-defensive-css)',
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
      text: 'Adding our Stylelint plugin for defensive CSS',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s return to our original project and add our plugin:',
        },
      ],
    },
    {
      code: 'npm i stylelint-plugin-defensive-css --save-dev',
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When we initially set up the project, Stylelint created a ',
        },
        {
          kind: 'code',
          text: '.stylelintrc.json',
        },
        {
          kind: 'text',
          text: ' file to manage its settings and rules. Let’s edit this file to add our defensive CSS plugin:',
        },
      ],
    },
    {
      code: `{
  /* Base setup from Stylelint */
  "extends": ["stylelint-config-standard"],

  /* We create the plugins array and add our Defensive CSS plugin */
  "plugins": ["stylelint-plugin-defensive-css"]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, just updating our settings with the plugin won’t change how Stylelint works. We need to define which rules to enforce. The plugin provides multiple rules, each of which enforces a different defensive CSS best practice.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To get started, we will update ',
        },
        {
          kind: 'code',
          text: '.stylelintrc.json',
        },
        {
          kind: 'text',
          text: ' again to enable our plugin within a new ',
        },
        {
          kind: 'code',
          text: 'rules',
        },
        {
          kind: 'text',
          text: ' object:',
        },
      ],
    },
    {
      code: `{
  "extends": ["stylelint-config-standard"],
  "plugins": ["stylelint-plugin-defensive-css"],

  /* Create a rules object to customize Stylelint's behavior */
  "rules": {
    "plugin/use-defensive-css": [true, {}]
  }
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Note that you may need to reload your editor for new settings to take effect. Let’s go ahead and explore each of the rules the plugin provides.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'The background-repeat rule',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By enabling the ',
        },
        {
          kind: 'code',
          text: 'background-repeat',
        },
        {
          kind: 'text',
          text: ' rule, Stylelint will warn about and prevent background images from unintentionally repeating on larger screens.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To enable this rule, we will update the ',
        },
        {
          kind: 'code',
          text: 'rules',
        },
        {
          kind: 'text',
          text: ' object with the plugin settings.',
        },
      ],
    },
    {
      code: `"rules": {
  "plugin/use-defensive-css": [true, {
    "background-repeat": true
  }]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, with the rule enabled, we can return to ',
        },
        {
          kind: 'code',
          text: 'index.css',
        },
        {
          kind: 'text',
          text: ' to test it out. If we add the following snippet into our file, we should see our new plugin warning us about not setting a background repeat value:',
        },
      ],
    },
    {
      code: `.container {
  background-image: url("");
}

.wrapper {
  background: url("") no-repeat;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After adding this code, the plugin should report an error for ',
        },
        {
          kind: 'code',
          text: '.container',
        },
        {
          kind: 'text',
          text: ' but not for ',
        },
        {
          kind: 'code',
          text: '.wrapper',
        },
        {
          kind: 'text',
          text: '. This is because ',
        },
        {
          kind: 'code',
          text: '.container',
        },
        {
          kind: 'text',
          text: ' does not declare a ',
        },
        {
          kind: 'code',
          text: 'background-repeat',
        },
        {
          kind: 'text',
          text: ' value, while ',
        },
        {
          kind: 'code',
          text: '.wrapper',
        },
        {
          kind: 'text',
          text: ' does:',
        },
      ],
    },
    {
      image: {
        alt: 'Stylelint Reporting An Error For The Background Repeat Rule',
        src: img2StylelintReportingErrorBackgroundRepeatRuleImage,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 4,
      text: 'The custom-property-fallbacks rule',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The next rule we can enforce is custom property fallbacks. As we explored in the demo earlier, using an undefined property, or mistyping the name, could have pretty dramatic effects in the UI. However, not every error will be so recognizable.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Prevent these errors by enabling the ',
        },
        {
          kind: 'code',
          text: 'custom-property-fallbacks',
        },
        {
          kind: 'text',
          text: ' rule:',
        },
      ],
    },
    {
      code: `"rules": {
   "plugin/use-defensive-css": [true, {
     "background-repeat": true
     "custom-property-fallbacks": true
   }]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, we can change the ',
        },
        {
          kind: 'code',
          text: '.wrapper',
        },
        {
          kind: 'text',
          text: ' class to reference a custom property that does not exist to trigger an error:',
        },
      ],
    },
    {
      code: `.wrapper {
  background: var(--hero-bg) no-repeat;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Here’s the custom property fallback error as reported by Stylelint:',
        },
      ],
    },
    {
      image: {
        alt: 'Stylelint Reporting A Custom Property Fallback Error',
        src: img3StylelintReportingCustomPropertyFallbackErrorImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Given the modern reliance on custom properties in CSS, this rule can become a bit much. However, sometimes we have theme values or global design tokens we can trust to be defined. In these situations, we can change this rule to ignore specific custom property patterns:',
        },
      ],
    },
    {
      code: '"custom-property-fallbacks": [true, { "ignore": ["theme-"] }]',
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We can extend the ',
        },
        {
          kind: 'code',
          text: 'custom-property-fallbacks',
        },
        {
          kind: 'text',
          text: ' rule with an ',
        },
        {
          kind: 'code',
          text: 'ignore',
        },
        {
          kind: 'text',
          text: ' property. The plugin will convert each string into a regular expression like ',
        },
        {
          kind: 'code',
          text: 'new RegExp(string)',
        },
        {
          kind: 'text',
          text: ' to be matched against each custom property. If the custom property matches, Stylelint will ignore it.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Use this to ignore design tokens, which may have a namespace like ',
        },
        {
          kind: 'code',
          text: 'theme-',
        },
        {
          kind: 'text',
          text: ', for example:',
        },
      ],
    },
    {
      image: {
        alt: 'Extending Custom Property Fallbacks Rule With Ignore Property To Ignore Design Tokens, In This Case, The Theme Namespace',
        src: img4IgnoreLintingCustomPropertiesThemeNamespaceImage,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 4,
      text: 'The flex-wrapping rule',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Despite ',
        },
        {
          kind: 'code',
          text: 'flex',
        },
        {
          kind: 'text',
          text: ' being a well-supported CSS feature for years, it’s still common for flex items to extend beyond their container when the screen size is too narrow.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By default, flex items will not ',
        },
        {
          href: 'https://blog.logrocket.com/guide-wrapping-css/',
          kind: 'link',
          label: 'wrap to a new line',
        },
        {
          kind: 'text',
          text: '. Instead, use the ',
        },
        {
          kind: 'code',
          text: 'flex-wrapping',
        },
        {
          kind: 'text',
          text: ' rule to make flex wrapping a default of your own:',
        },
      ],
    },
    {
      code: `"rules": {
  "plugin/use-defensive-css": [true, {
     "background-repeat": true,
    "custom-property-fallbacks": [true, { "ignore": ["theme-"] }],
     "flex-wrapping": true
  }]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We know the drill by now. With the ',
        },
        {
          kind: 'code',
          text: 'flex-wrapping',
        },
        {
          kind: 'text',
          text: ' rule enabled, let’s change our styles again to trigger an error:',
        },
      ],
    },
    {
      code: `.wrapper {
  background: var(--theme-hero-bg) no-repeat;
  display: flex;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Stylelint will then report our ',
        },
        {
          kind: 'code',
          text: 'flex-wrapping',
        },
        {
          kind: 'text',
          text: ' error like so:',
        },
      ],
    },
    {
      image: {
        alt: 'Stylelint Reporting A Flex Wrapping Error',
        src: img5StylelintReportingFlexWrappingErrorImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This plugin expects any flex row to have its ',
        },
        {
          kind: 'code',
          text: 'flex-wrap',
        },
        {
          kind: 'text',
          text: ' property set to either ',
        },
        {
          kind: 'code',
          text: 'wrap',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: 'wrap-reverse',
        },
        {
          kind: 'text',
          text: '. Now, there’s been some debate whether the plugin should accept ',
        },
        {
          kind: 'code',
          text: 'nowrap',
        },
        {
          kind: 'text',
          text: ', but we’ll cover that further when discussing our ',
        },
        {
          href: '#linting-defensive-logical-css-real-world',
          kind: 'link',
          label: 'real-world experience',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'The vendor-prefix-grouping rule',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While the web has evolved to where vendor prefixes feel quite ancient, there are times when we need them, and even more times when we find them in legacy codebases. If we enable the ',
        },
        {
          kind: 'code',
          text: 'vendor-prefix-grouping',
        },
        {
          kind: 'text',
          text: ' rule, Stylelint will flag any rule with multiple vendor-prefixed selectors:',
        },
      ],
    },
    {
      code: `"rules": {
  "plugin/use-defensive-css": [true, {
     "background-repeat": true,
     "custom-property-fallbacks": [true, { "ignore": ["theme-"] }],
     "flex-wrapping": true,
     "vendor-prefix-grouping": true
  }]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, if we return to the earlier vendor prefix demo, we can see how Stylelint would handle those selectors:',
        },
      ],
    },
    {
      code: `&::placeholder,
&::-webkit-input-placeholder,
&::-moz-placeholder,
&:-ms-input-placeholder,
&:-moz-placeholder {
  color: var(--color-core-secondary);
  font-weight: bold;
  font-style: italic;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Here’s Stylelint reporting an error for vendor prefix grouping:',
        },
      ],
    },
    {
      image: {
        alt: 'Stylelint Reporting An Error For Vendor Prefix Grouping',
        src: img6StylelintReportingErrorVendorPrefixGroupingImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Defensive CSS originated as a set of best practices for creating resilient UIs, but it has grown since its original blog post to become a fair amount to remember. However, with Stylelint, we can enforce some patterns naturally. Developers forget. Linters do not.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While defensive CSS introduced general concepts to follow, logical CSS introduced a slew of new properties, values, and units, as well as an updated box model — all of which Stylelint can remember for us.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Exploring logical CSS practices',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Logical and defensive CSS have similar goals. Each strive to make our UIs resilient across a dynamic range of users. Defensive CSS focuses on the variable nature of content, while logical CSS redefines the CSS box model to support a growing intersection of users, devices and cultures.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But that’s just a bunch of words. What does it actually mean in practice?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In 2017, I moved from the USA to Finland. Transitioning into this culture had been buttery smooth. Learning the language, however, has been significantly less smooth. Luckily, many websites I visit here offer an English option. From a design and development standpoint, there’s no major change to the UI. We’re swapping out one set of language strings with another.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But what if I had moved to Israel instead?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There, the websites would no longer be swapping a set of Latin-based text strings for another. Hebrew is not only a distinct set of characters, but read and written from right to left. When it comes to defining our UI and laying out content, the concept of “left” and “right” is different between these two cultures.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is where logical CSS comes in. It provides a set of properties, values, and units that are no longer tied to physical directions on a screen, but the logical flow of content. With logical CSS, our UIs can support fluid content regardless of its direction or writing mode:',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/WNapYEb',
      kind: 'embed',
      provider: 'codepen',
      title: 'Logical CSS – Direction Toggle',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If you’d like to dig deeper into logical CSS, check out this ',
        },
        {
          href: 'https://blog.logrocket.com/css-logical-properties-guide/',
          kind: 'link',
          label: 'guide to CSS logical properties',
        },
        {
          kind: 'text',
          text: '. Otherwise, let’s move on to demonstrating how to use another Stylelint plugin for linting logical CSS.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Linting logical CSS with Stylelint',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Again, linting can not only help to enforce best practices, but it can also ease the learning curve of new properties and values. Logical CSS introduces a new paradigm regarding how we think about x- and y- axes and the flow of content. It can be a lot.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We can use Stylelint to find and fix physical CSS and introduce us to logical CSS continuously and gradually. We will install another plugin — ',
        },
        {
          kind: 'code',
          text: '[stylelint-plugin-logical-css](https://github.com/yuschick/stylelint-plugin-logical-css)',
        },
        {
          kind: 'text',
          text: ' — to lint for logical CSS.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Adding our Stylelint plugin for logical CSS',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s return to our original project again and add this latest plugin:',
        },
      ],
    },
    {
      code: 'npm i stylelint-plugin-logical-css --save-dev',
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After the plugin is installed, we can return to the ',
        },
        {
          kind: 'code',
          text: '.stylelintrc.json',
        },
        {
          kind: 'text',
          text: ' settings file and update the ',
        },
        {
          kind: 'code',
          text: 'plugins',
        },
        {
          kind: 'text',
          text: ' array:',
        },
      ],
    },
    {
      code: `{
  /* We add the Logical CSS plugin to our list of Stylelint plugins */
  "plugins": ["stylelint-plugin-logical-css", "stylelint-plugin-defensive-css"]
}`,
      kind: 'code',
      language: 'json',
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
          text: 'stylelint-plugin-logical-css',
        },
        {
          kind: 'text',
          text: ' plugin exposes a couple different rules to best support the transition to logical CSS. As before, you may need to reload your editor for new settings to take effect. Then, let’s explore the rules we can use with this plugin.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'The plugin/use-logical-properties-and-values rule',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Perhaps the biggest learning curve that Logical CSS poses is the sheer amount of new properties and values.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Gone are the physical directions of bottom, left, right, and top. In their place are their logical equivalents of inline and block start and end. Gone are the physical alignment properties, like left and right or x and y. Again, logical CSS replaces them with start and end values.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'All of this is a lot to keep in mind when features keep growing and timelines keep shrinking. This is where the ',
        },
        {
          kind: 'code',
          text: 'plugin/use-logical-properties-and-values',
        },
        {
          kind: 'text',
          text: ' rule can be used.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s enable it in our ',
        },
        {
          kind: 'code',
          text: '.stylelintrc.json',
        },
        {
          kind: 'text',
          text: ' file, and test it out to see how it can speed up the adoption of logical CSS:',
        },
      ],
    },
    {
      code: `"rules": {
  "plugin/use-logical-properties-and-values": [true, {}]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s try with a block of CSS to see how the Stylelint responds:',
        },
      ],
    },
    {
      code: `.container {
  max-width: 90ch;
  text-align: left;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With this rule enabled, Stylelint will give an error when there are physical properties and/or values. As part of its error message, however, it will provide the logical alternative. It does this to help ease the transition into learning each of the new logical properties and values:',
        },
      ],
    },
    {
      image: {
        alt: 'Stylelint Reporting An Error For The Use Of Physical Properties And Values',
        src: img7StylelintReportingErrorUsePhysicalPropertiesValuesImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'You can find a ',
        },
        {
          href: 'https://github.com/yuschick/stylelint-plugin-logical-css#supported-properties-and-values',
          kind: 'link',
          label: 'full list of properties and values',
        },
        {
          kind: 'text',
          text: ' the plugin will lint on GitHub.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Of course, if manually updating each error seems a bit cumbersome — and in larger codebases, it certainly can be — we can pair this rule with the ',
        },
        {
          kind: 'code',
          text: '--fix',
        },
        {
          kind: 'text',
          text: ' flag in Stylelint to automatically fix any errors on save or lint.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What happens, though, if this rule is enabled and somebody runs ',
        },
        {
          kind: 'code',
          text: 'lint --fix',
        },
        {
          kind: 'text',
          text: ' on the entire codebase? Well, the entire codebase and every instance of a physical property in any CSS file will be changed. Not a pull request anybody wants to review.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is one reason the ',
        },
        {
          kind: 'code',
          text: 'plugin/use-logical-properties-and-values',
        },
        {
          kind: 'text',
          text: ' rule has a couple of different options.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'First, we can prevent the previous scenario of changing an entire codebase at once with the ',
        },
        {
          kind: 'code',
          text: 'disable-auto-fix',
        },
        {
          kind: 'text',
          text: ' option:',
        },
      ],
    },
    {
      code: `"rules": {
  "plugin/use-logical-properties-and-values": [true, {
    "disable-auto-fix": true
  }]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What this means is, even if Stylelint has its ',
        },
        {
          kind: 'code',
          text: '--fix',
        },
        {
          kind: 'text',
          text: ' flag enabled, this rule will not autofix. This allows entire codebases to be linted safely, and the conversion to Logical CSS to be gradual.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Gradual adoption of logical CSS is best. Although browsers support most of the spec, they don’t yet support all of it. But we don’t want a codebase of errors on properties we can’t support. For this reason, the ',
        },
        {
          kind: 'code',
          text: 'plugin/use-logical-properties-and-values',
        },
        {
          kind: 'text',
          text: ' rule has an ',
        },
        {
          kind: 'code',
          text: 'ignore',
        },
        {
          kind: 'text',
          text: ' option:',
        },
      ],
    },
    {
      code: `"rules": {
  "plugin/use-logical-properties-and-values": [true, {
    "disable-auto-fix": true,
    "ignore": ["overflow-y", "overflow-x"]
  }]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'At the time of this writing, the logical equivalents of the physical ',
        },
        {
          kind: 'code',
          text: 'overflow-',
        },
        {
          kind: 'text',
          text: ' properties don’t have great browser support. These are prime examples of properties we don’t want to lint. By adding them to the ',
        },
        {
          kind: 'code',
          text: 'ignore',
        },
        {
          kind: 'text',
          text: ' array, Stylelint will not lint them, allowing our adoption of logical CSS to go hand in hand with the increasing browser support.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While properties and values make up most of the Logical CSS spec, the ',
        },
        {
          kind: 'code',
          text: 'stylelint-plugin-logical-css',
        },
        {
          kind: 'text',
          text: ' plugin has a second rule to cover what remains.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 4,
      text: 'The plugin/use-logical-units rule',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In addition to the new properties and values, logical CSS also introduces new logical units.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'You may be familiar with viewport units like ',
        },
        {
          kind: 'code',
          text: 'vh',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'vw',
        },
        {
          kind: 'text',
          text: ' for viewport height and viewport width. We often use these units to size our UI relative to a device.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'CSS has introduced ',
        },
        {
          href: 'https://blog.logrocket.com/improving-mobile-design-latest-css-viewport-units/',
          kind: 'link',
          label: 'other CSS viewport options',
        },
        {
          kind: 'text',
          text: ' to provide even greater control, but they all suffer from the same physical limitations. Therefore, each unit has a new logical equivalent.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But first, let’s enable the rule and give it a spin:',
        },
      ],
    },
    {
      code: `"rules": {
  "plugin/use-logical-units": [true, {}]
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If we lint the following CSS, Stylelint will report errors for the physical units:',
        },
      ],
    },
    {
      code: `.container {
  inline-size: 50vw;
  max-block-size: 100vh;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Its error messages will, again, include the logical unit to use instead:',
        },
      ],
    },
    {
      image: {
        alt: 'Stylelint Reporting An Error For The Use Of Physical Viewport Units',
        src: img8StylelintReportingErrorUsePhysicalViewportUnitsImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'You can find a full ',
        },
        {
          href: 'https://github.com/yuschick/stylelint-plugin-logical-css#supported-units',
          kind: 'link',
          label: 'list of physical units the plugin will lint',
        },
        {
          kind: 'text',
          text: ' on GitHub.',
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
          text: 'plugin/use-logical-units',
        },
        {
          kind: 'text',
          text: ' rule has the same options as the properties and values rule. We can use Stylelint’s ',
        },
        {
          kind: 'code',
          text: '--fix',
        },
        {
          kind: 'text',
          text: ' flag to swap out physical units for logical ones, but we can disable this with the ',
        },
        {
          kind: 'code',
          text: 'disable-auto-fix',
        },
        {
          kind: 'text',
          text: ' option.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Like some properties, not all logical units have great browser support yet. We can ignore linting these units with the ',
        },
        {
          kind: 'code',
          text: 'ignore',
        },
        {
          kind: 'text',
          text: ' option and adopt them as browser support improves:',
        },
      ],
    },
    {
      code: `{
  "rules": {
    "plugin/use-logical-properties-and-values": [true, {
      "disable-auto-fix": true,
      "ignore": ["dvh", "dvw"]
    }]
  }
}`,
      kind: 'code',
      language: 'json',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'How linting defensive and logical CSS looks in the real world',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the world of frontend development, it’s easy to greet new features with a sense of skepticism. It’s often warranted. Even in this article we’ve mentioned browser support multiple times.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now may be a good time to explore how using Stylelint to enforce defensive and logical CSS has looked in a production environment.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'During a recent work project, which had already used Stylelint heavily, my team had migrated to logical CSS. This process began with an RFC to ensure the entire team had visibility into the decision, and ended with us linting for logical properties and values.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The logical units rule didn’t offer our particular project much value in the short term. As support for logical units improves, though, we’ll enable it.',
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
          text: 'disable-auto-fix',
        },
        {
          kind: 'text',
          text: ' option was a must. Without it, and the next pull request would have triggered a GitHub action to fix every CSS file in every frontend project within our monorepo. Not ideal.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We had also used the ',
        },
        {
          kind: 'code',
          text: 'ignore',
        },
        {
          kind: 'text',
          text: ' option to prevent linting physical ',
        },
        {
          kind: 'code',
          text: 'overflow-x/y',
        },
        {
          kind: 'text',
          text: ' properties. The browser support wasn’t what we needed it to be yet for their logical equivalents. Though, we may ignore even more properties in the future, like ',
        },
        {
          kind: 'code',
          text: 'overscroll-behavior-x/y',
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
          text: 'After the successful rollout of logical CSS linting, the project then moved to enforce defensive CSS patterns. However, we found the ',
        },
        {
          kind: 'code',
          text: 'custom-property-fallbacks',
        },
        {
          kind: 'text',
          text: ' rule to be heavy, so we disabled it.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But the other rules had been helpful, particularly ',
        },
        {
          kind: 'code',
          text: 'flex-wrapping',
        },
        {
          kind: 'text',
          text: '. It’s easy to forget to wrap flex items until they fall outside of their container and distort your UI. This rule, alone, will help the move toward a responsive product.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This rule inspired a discussion, though. The rule will throw an error anytime a flex container does not have a ',
        },
        {
          kind: 'code',
          text: 'flex-wrap: wrap',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: 'flex-wrap: wrap-reverse',
        },
        {
          kind: 'text',
          text: ' style set. But what about ',
        },
        {
          kind: 'code',
          text: 'flex-wrap: nowrap',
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
          text: 'Should the plugin trust that if a developer manually defines the container to not wrap, that they know what they’re doing and why? Consider a carousel-like component that displays all of its content in an overflowing row to be scrolled. Should we force this to have a flex wrap value?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What do you think? Should the plugin support the ',
        },
        {
          kind: 'code',
          text: 'nowrap',
        },
        {
          kind: 'text',
          text: ' value as part of its ',
        },
        {
          kind: 'code',
          text: 'flex-wrapping',
        },
        {
          kind: 'text',
          text: ' rule?',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Recap and conclusion',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The growth of CSS over the past few years has been immense. While it’s never been easy to write well-structured and flexible styles, doing so feels both easier and harder than ever now. There are more features to make styling better, but the learning curve to use them all effectively can be steep.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this article, we explored how we can use Stylelint to lint our styles and ease the adoption of new patterns and best practices. We discovered how defensive CSS can make our UIs resilient to dynamic and variable content, and how logical CSS can do the same, but for dynamic and variable users.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If we’re familiar with linting our JavaScript, then we’re familiar with the benefits of doing so. As CSS rapidly evolves to become far more complex and powerful than its ever been, there’s no reason to not treat it with the same respect and lint it accordingly.',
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
              href: 'https://codepen.io/collection/bNkPRB',
              kind: 'link',
              label: 'CodePen Demos',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://defensivecss.dev/',
              kind: 'link',
              label: 'Defensive CSS project',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://stylelint.io/',
              kind: 'link',
              label: 'Stylelint',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://github.com/yuschick/stylelint-plugin-defensive-css',
              kind: 'link',
              label: 'Stylelint Plugin Defensive CSS',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://github.com/yuschick/stylelint-plugin-logical-css',
              kind: 'link',
              label: 'Stylelint Plugin Logical CSS',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2023-05-31',
  keyPoints: [
    'Defensive CSS keeps an interface intact when its content changes.',
    'Logical CSS adapts a layout to its language and direction.',
    'Two Stylelint plugins enforce both, so nobody has to remember every rule.',
    'Roll them out gradually, with auto-fix off and unsupported properties ignored.',
  ],
  publication: {
    href: 'https://blog.logrocket.com/linting-defensive-logical-css-stylelint-plugins/',
    name: 'LogRocket',
  },
  slug: 'linting-defensive-and-logical-css-with-stylelint-plugins',
  summary:
    'Enforcing defensive and logical CSS with Stylelint, including a real-world team rollout.',
  tags: ['css'],
  title: 'Linting defensive and logical CSS with Stylelint plugins',
} satisfies ArticleContent;
