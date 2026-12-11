import codeSnippet1Image from '@portfolio-assets/articles/easy-peasy-stores-with-public-and-private-actions/code-snippet-1.png';
import codeSnippet2Image from '@portfolio-assets/articles/easy-peasy-stores-with-public-and-private-actions/code-snippet-2.png';
import codeSnippet3Image from '@portfolio-assets/articles/easy-peasy-stores-with-public-and-private-actions/code-snippet-3.png';
import codeSnippet4Image from '@portfolio-assets/articles/easy-peasy-stores-with-public-and-private-actions/code-snippet-4.png';
import codeSnippet5Image from '@portfolio-assets/articles/easy-peasy-stores-with-public-and-private-actions/code-snippet-5.png';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/easy-peasy-stores-with-public-and-private-actions.md` (0ab96aa). */
export const easyPeasyStoresWithPublicAndPrivateActions = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Since the end of 2019, I have been using ',
        },
        {
          href: 'https://easy-peasy.now.sh/',
          kind: 'link',
          label: 'Easy Peasy',
        },
        {
          kind: 'text',
          text: " to manage the state of my applications both professionally and personally. The library has a familiar API and logic with a lightweight feel and good flexibility. If you're using or have used Redux and aren't fully sold on it, take a look into Easy-Peasy. It may be worth it.",
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: '"Easy Peasy is an abstraction of Redux, providing a re-imagined API that focuses on developer experience." --- ',
          },
          {
            href: 'https://easy-peasy.now.sh/',
            kind: 'link',
            label: "Easy Peasy's official website",
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Each time I've set up an Easy Peasy store, I've experimented more with its implementation. I've asked myself more questions about not only what the library can do but what can be done with it. During my latest project, I had asked myself, \"What if I wanted my app to have access to only a specific subset of actions? Can Easy Peasy create private and public actions for its stores?\"",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I looked through the docs but didn't find an answer to this question. I'd hoped for something like JavaScript classes where I could preface any action or state value with ",
        },
        {
          kind: 'code',
          text: 'private',
        },
        {
          kind: 'text',
          text: ". But while that wasn't the case, that doesn't mean that wasn't the answer.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I mentioned that with each project, I explored more of not only what Easy Peasy could do but what I could do with it --- and this will be an example of the latter.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Note: This article will assume a base understanding of creating a store and Hooks using Easy Peasy. Some code samples will roughly include these concepts but will not explain them or show them in full. Please visit the',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          href: 'https://easy-peasy.now.sh/docs/introduction/',
          kind: 'link',
          label: 'Easy Peasy docs',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          kind: 'emphasis',
          text: 'for better information on getting started.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The Project',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Recently, I've been working on creating a centralized store that will serve both a React web app and a React Native app. The store will contain all state values, data requests, resolver logic, and TypeScript types. That way, both products are consistent in pulling data from the same place, the same way, with the same logic, all with a singular point for updating and maintenance. The store is installed like any other npm package and exposes a provider to both apps and both teams.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'And that is where the idea for public and private actions came to mind.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "This store will be used across products and teams. Right now, it's easy to work with the other developers, but as the teams grow, ultimately, this may not be the case. The patterns and logic discussed across the team now may not always be clearly communicated later, whether in person or through documentation, and then those patterns may break down.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A way to alleviate that now, and later at scale, is to only expose the actions the apps should be using.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Exposing Public Actions',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "As mentioned, I didn't see a way in the docs for Easy Peasy to support this functionality out of the box, so I had to get a little creative to achieve it.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's look at an example model that we'll use throughout:",
        },
      ],
    },
    {
      image: {
        alt: 'Example code of creating a set of public actions inside of an Easy Peasy state management store',
        src: codeSnippet1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Example store model with Easy Peasy',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the (abbreviated) code above, we have a store for ',
        },
        {
          kind: 'code',
          text: 'Projects',
        },
        {
          kind: 'text',
          text: '. It contains all of its own state, actions, and thunks. Using Easy Peasy, we can create Hooks to access this store in our UI:',
        },
      ],
    },
    {
      image: {
        alt: 'Creating a set of React hooks to connect to the Easy Peasy store state and store actions',
        src: codeSnippet2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Example of using Easy Peasy Hooks in the UI',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As seen in the code above, the ',
        },
        {
          kind: 'code',
          text: 'useStoreState',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'useStoreActions',
        },
        {
          kind: 'text',
          text: ' Hooks expose the entire ',
        },
        {
          kind: 'code',
          text: 'Project',
        },
        {
          kind: 'text',
          text: ' store. However, we want to restrict that.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Specifically, the pattern here is to have ',
        },
        {
          kind: 'code',
          text: 'thunks',
        },
        {
          kind: 'text',
          text: ' maintain ',
        },
        {
          kind: 'code',
          text: 'error',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'loading',
        },
        {
          kind: 'text',
          text: ' states manually. It will also take its response and call ',
        },
        {
          kind: 'code',
          text: 'actions.setProjects()',
        },
        {
          kind: 'text',
          text: " on its own. Because of this pattern, we don't want the UI to have access to ",
        },
        {
          kind: 'code',
          text: 'setError',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'setLoading',
        },
        {
          kind: 'text',
          text: ', or ',
        },
        {
          kind: 'code',
          text: 'setProjects',
        },
        {
          kind: 'text',
          text: ' since all of those actions are handled internally within the store. We want the UI to only have access to ',
        },
        {
          kind: 'code',
          text: 'setActiveProjectSlug',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'fetchProjects',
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
      text: 'Creating Our Custom Hooks',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We have identified which actions should be privateand which should be exposed to the UI.',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Private: ',
            },
            {
              kind: 'code',
              text: 'setError',
            },
            {
              kind: 'text',
              text: ', ',
            },
            {
              kind: 'code',
              text: 'setLoading',
            },
            {
              kind: 'text',
              text: ', ',
            },
            {
              kind: 'code',
              text: 'setProjects',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Public: ',
            },
            {
              kind: 'code',
              text: 'setActiveProjectSlug',
            },
            {
              kind: 'text',
              text: ', ',
            },
            {
              kind: 'code',
              text: 'fetchProjects',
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
          text: "Knowing that, let's create our own custom Hooks in the centralized store to filter out anything considered private:",
        },
      ],
    },
    {
      image: {
        alt: 'An example of creating a custom React Hook to expose only public values from Easy Peasy',
        src: codeSnippet3Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Creating a custom Hook to expose public actions from Easy Peasy store',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Here, we've created a custom Hook (",
        },
        {
          kind: 'code',
          text: 'useProjectActions',
        },
        {
          kind: 'text',
          text: ') that calls the base Hook (',
        },
        {
          kind: 'code',
          text: 'useStoreActions',
        },
        {
          kind: 'text',
          text: '). Since the base Hook returns everything from the store, we destructure out only the actions we want (',
        },
        {
          kind: 'code',
          text: 'fetchProjects',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'setActiveProjectSlug',
        },
        {
          kind: 'text',
          text: ') and return them, leaving behind anything else we consider to be private.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Note: The same thing can be done for public and private state values as well.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'TypeScript',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Another reason I like Easy Peasy is its integration with TypeScript. Since the current project is done in TypeScript, let's see an example of how to type out our new custom Hooks.",
        },
      ],
    },
    {
      image: {
        alt: 'An example of creating the custom React Hooks using TypeScript',
        src: codeSnippet4Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Creating custom Hooks with Easy Peasy in TypeScript',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When creating the store in TypeScript, actions and thunks use the types of ',
        },
        {
          kind: 'code',
          text: 'Action',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'Thunk',
        },
        {
          kind: 'text',
          text: ' exported from Easy Peasy. But when consuming these actions through the ',
        },
        {
          kind: 'code',
          text: 'useStoreActions',
        },
        {
          kind: 'text',
          text: ' Hook, they are now typed as ',
        },
        {
          kind: 'code',
          text: 'ActionCreator',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'ThunkCreator',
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
          text: 'Now, our new custom ',
        },
        {
          kind: 'code',
          text: 'useProjectActions',
        },
        {
          kind: 'text',
          text: ' is typed and exposes only the actions we want the UI to consume.',
        },
      ],
    },
    {
      image: {
        alt: 'Showcasing the TypeScript method autocompletion with the custom React Hooks',
        src: codeSnippet5Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'TypeScript suggestion on the newly typed custom Hooks',
        },
      ],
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
          text: "Stores can quickly become large, with multiple models all containing their own actions, thunks, and state. When a store like that is being consumed across multiple apps with different teams and developers, it can become confusing to use in the UI with all of that data being exposed. Without clear communication and documentation (and even still), it is a matter of time until something is called or used that shouldn't be, the UI falters, and the store patterns break.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By taking the extra step of creating custom Hooks to filter out anything considered private, that confusion in the UI can be cleared up and the patterns in the store can be maintained.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "There's a difference between what a library can do and what can be done with it. Easy Peasy is a terrific library that does a lot of things well, but the things that can be done ",
        },
        {
          kind: 'emphasis',
          text: 'with',
        },
        {
          kind: 'text',
          text: ' it expand that functionality even further.',
        },
      ],
    },
  ],
  date: '2020-10-18',
  slug: 'easy-peasy-stores-with-public-and-private-actions',
  summary:
    'Easy Peasy is a terrific state management library that does a lot of things well, and what can be built with it expands that functionality even further.',
  title: 'Easy Peasy Stores with Public and Private Actions',
} satisfies ArticleContent;
