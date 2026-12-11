import codeSnippet1Image from '@portfolio-assets/articles/improve-web-app-accessibility-with-react-focus-on/code-snippet-1.png';
import codeSnippet2Image from '@portfolio-assets/articles/improve-web-app-accessibility-with-react-focus-on/code-snippet-2.png';
import codeSnippet3Image from '@portfolio-assets/articles/improve-web-app-accessibility-with-react-focus-on/code-snippet-3.png';
import demoProject1Image from '@portfolio-assets/articles/improve-web-app-accessibility-with-react-focus-on/demo-project-1.gif';
import demoProject2Image from '@portfolio-assets/articles/improve-web-app-accessibility-with-react-focus-on/demo-project-2.gif';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/improve-accessibility-with-react-focus-on.md` (0ab96aa). */
export const improveWebAppAccessibilityWithReactFocusOn = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Many moons ago, when I started working as a front-end developer, I didn't know much about web accessibility. That changed when I worked on a team at a large insurance company and was put in charge of making the product accessible. You see, in the US, something like the inability to file an insurance claim on a website due to inaccessibility could lead to lawsuits. Super duper expensive lawsuits.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I didn't want to be responsible for that.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As a result, I learned a lot in a short period of time about accessibility. Since then, it has become an area of focus in which I take a lot of pride as a developer.',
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
          text: "Working toward accessibility goals can be tough and, frankly, a little extra time consuming. So it is easy for this fundamental element of a product to be overlooked. But you know what else takes extra time and effort? Testing, type checking-- yet these practices have become a standard. So why hasn't accessibility become just as recognized throughout the field?",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Tooling.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "There hasn't been a wide selection of tooling that eased some of the necessary requirements of accessibility compliance. Let's consider a ",
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' component. The ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: " would need to keep the user's keyboard focus within itself while auto-focusing the first possible element. Closing it would need to be tied to the ",
        },
        {
          kind: 'code',
          text: 'escape',
        },
        {
          kind: 'text',
          text: " key, and once closed, the user's focus would need to be returned to the element that triggered the ",
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' in the first place.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "That's a lot to manage.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The first library I used to help with these challenges was ',
        },
        {
          href: 'https://allyjs.io/',
          kind: 'link',
          label: 'Ally.JS',
        },
        {
          kind: 'text',
          text: '. It provided a lot of different methods for handling these specific use cases. At first, it seemed revolutionary as I enhanced a bunch of my projects using it. But as the story goes with front-end development, after some time, what was once revolutionary had become legacy. The library was not regularly maintained and therefor, fell behind the times.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I recently started on a new product in the Education Tech field. In this area, specifically, accessibility is not just a nice feature but an absolute requirement.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I knew two things.',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Providing education software to the public sector without accommodating special needs schools, classes, and students would not only be a failure of the development team, but a bad business practice in alienating an entire demographic of the target audience.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Ally.JS could no longer handle the requirements within the coding environment',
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
          text: 'So that led me to Google, which led me to the library I am excited to (',
        },
        {
          kind: 'emphasis',
          text: 'finally! geesh!',
        },
        {
          kind: 'text',
          text: ') tell you all about.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'React-Focus-On',
    },
    {
      kind: 'paragraph',
      text: [
        {
          href: 'https://github.com/theKashey/react-focus-on',
          kind: 'link',
          label: 'https://github.com/theKashey/react-focus-on',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'React-Focus-On is a web accessibility library specifically geared toward the React environment with TypeScript support. It touts itself as...',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'The final solution for WAI ARIA compatible Modal Dialogs or any full-screen tasks',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Bold.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "So let's first look at what we'll be building today, then we'll break it down to see just how easy is React-Focus-On after all.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The example used in this article will be available on GitHub. ',
        },
        {
          href: 'https://github.com/yuschick/react-focus-on-demo',
          kind: 'link',
          label: 'https://github.com/yuschick/react-focus-on-demo',
        },
      ],
    },
    {
      image: {
        alt: 'Accessible React modal component',
        src: demoProject1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Yep, a standard-looking modal, ',
        },
        {
          kind: 'emphasis',
          text: 'but',
        },
        {
          kind: 'text',
          text: ' there are several things happening that separate it from non-accessible modals.',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'When the modal opens, notice that the first focusable element, ',
            },
            {
              kind: 'code',
              text: 'Blue',
            },
            {
              kind: 'text',
              text: ', is focused already.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'When tabbing through the elements, notice that after reaching the submit button, the focus then appears on the close icon. This is called focus trapping, and it keeps the focus of the keyboard within the modal.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Behind the scenes, in the code itself, the markup outside of the modal is set to ',
            },
            {
              kind: 'code',
              text: 'aria-hidden="true"',
            },
            {
              kind: 'text',
              text: ' which prevents it from being seen by screen readers while the modal is open. The ',
            },
            {
              kind: 'code',
              text: 'body',
            },
            {
              kind: 'text',
              text: ' itself is also scroll locked, keeping the page steady behind the modal.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'When the modal closes, the button that triggered it initially is given focus again, returning the user back to their previous location.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Closing the modal also removes the ',
            },
            {
              kind: 'code',
              text: 'aria-hidden',
            },
            {
              kind: 'text',
              text: ' attribute from the rest of the document.',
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
          text: 'That can be a lot of functionality to manage without a library. Hell, it was a lot to manage even with ',
        },
        {
          kind: 'code',
          text: 'AllyJS',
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
          text: 'So how can ',
        },
        {
          kind: 'code',
          text: 'React-Focus-On',
        },
        {
          kind: 'text',
          text: ' be used to achieve all of this? Like this...',
        },
      ],
    },
    {
      image: {
        alt: 'Snapshot of React-Focus-On code',
        src: codeSnippet1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The snipper above is a pretty bare example, but by wrapping our ',
        },
        {
          kind: 'code',
          text: 'Modal',
        },
        {
          kind: 'text',
          text: ' in a ',
        },
        {
          kind: 'code',
          text: 'FocusOn',
        },
        {
          kind: 'text',
          text: ' component, all of the previous accessibility functionality is covered by default and without any painful setup or configuration.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "In my opinion, making accessible modals and modal-like components has never been so convenient. But just because React-Focus-On does a lot by default, doesn't mean it doesn't have a few options up its sleeve.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Event Handlers',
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
          text: 'FocusOn',
        },
        {
          kind: 'text',
          text: ' component handles a lot already, but it can be expanded to make a few other features more convenient to implement, like closing on ',
        },
        {
          kind: 'code',
          text: 'esc',
        },
        {
          kind: 'text',
          text: ' and closing when the user clicks outside of the modal.',
        },
      ],
    },
    {
      image: {
        alt: 'An example of using React-Focus-On event props',
        src: codeSnippet2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this snippet, the ',
        },
        {
          kind: 'code',
          text: 'close',
        },
        {
          kind: 'text',
          text: ' prop has been assigned to the',
        },
        {
          kind: 'code',
          text: 'FocusOn',
        },
        {
          kind: 'text',
          text: ' events ',
        },
        {
          kind: 'code',
          text: 'onClickOutside',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'onEscapeKey',
        },
        {
          kind: 'text',
          text: '. These two options provide common functionality but without the need to write and manage event handlers yourself.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Shards',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Once in a while, there's a situation where an element outside of a focus-trapped modal should be included in the tabbable range or not hidden from interactions. React-Focus-On accepts a ",
        },
        {
          kind: 'code',
          text: 'shards',
        },
        {
          kind: 'text',
          text: ' property which is an array of element references.',
        },
      ],
    },
    {
      image: {
        alt: 'A code example of passing a shards array into FocusOn',
        src: codeSnippet3Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "While this modal example isn't a good use case for the ",
        },
        {
          kind: 'code',
          text: 'shards',
        },
        {
          kind: 'text',
          text: ' prop, the option has been helpful when building custom dropdown menus.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the example below, the label which toggles the menu is outside of the modal-like menu itself. However, the focus range should still include it. By passing the label as a ',
        },
        {
          kind: 'code',
          text: 'shard',
        },
        {
          kind: 'text',
          text: ", it's included in the focus range and accessible as another option to toggle the menu.",
        },
      ],
    },
    {
      image: {
        alt: 'An example of using shards for a drop down menu',
        src: demoProject2Image,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Animation',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While not a feature of React-Focus-On, feel free to wrap it in with ',
        },
        {
          kind: 'code',
          text: 'CSSTransition',
        },
        {
          kind: 'text',
          text: ' from ',
        },
        {
          kind: 'code',
          text: 'react-transition-group',
        },
        {
          kind: 'text',
          text: ' to combine accessibility with subtle a touch of animation.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If adding animation, be sure to check for ',
        },
        {
          kind: 'code',
          text: 'prefers-reduced-motion',
        },
        {
          kind: 'text',
          text: ' to simplify or disable the animation for those users.',
        },
      ],
    },
    {
      code: '@media (prefers-reduced-motion) {  // simplify or disable the animation}',
      kind: 'code',
      language: 'css',
    },
    {
      image: {
        alt: 'Animated modal using React Transition Group and React-Focus-On',
        src: demoProject1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Accessibility continues to be an oft-forgotten element of front-end development. There's a lot of reasons for this, but a major one has been the lack of convenient and powerful tooling. Well, after finding and using React-Focus-On, I feel there's no longer any excuse not have accessibility be a standard part of a workflow.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We write tests and type check--two standard pieces in web development. We must hold accessibility to the same standard and finally, we have a library that gives us no reason not to.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Resources:',
    },
    {
      kind: 'paragraph',
      text: [
        {
          href: 'https://github.com/theKashey/react-focus-on',
          kind: 'link',
          label: 'React Focus On',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          href: 'https://github.com/yuschick/react-focus-on-demo',
          kind: 'link',
          label: 'Article Demo Repo',
        },
      ],
    },
  ],
  date: '2020-10-10',
  slug: 'improve-web-app-accessibility-with-react-focus-on',
  summary:
    "Ensure your React and TypeScript project is accessible with React-Focus-On. It's so easy to use, there's no longer an excuse not to have an accessible product.",
  title: 'Improve Web App Accessibility with React-Focus-On',
} satisfies ArticleContent;
