import image0Jtu0mbdgphi4wrxuImage from '@portfolio-assets/articles/netlify-deploy-treating-warnings-as-errors/0-jtu0mbdgphi4wrxu.gif';
import buildScreenshot1Image from '@portfolio-assets/articles/netlify-deploy-treating-warnings-as-errors/build-screenshot-1.png';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/netlify-deploy-treating-warnings-as-errors.md` (0ab96aa). */
export const netlifyDeployTreatingWarningsAsErrors = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "If you're like me, you were minding your own business and deploying your latest feature to staging. And if you're even more like me, you're not in the habit or monitoring every single deploy but your pipeline just works.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Until it doesn't.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "This morning's deploy came to a grinding halt with the following error:",
        },
      ],
    },
    {
      code: 'Treating warnings as errors because process.env.CI = true.',
      kind: 'code',
      language: 'text',
    },
    {
      image: {
        alt: 'Brooklyn 99 --- Oh, cool',
        src: image0Jtu0mbdgphi4wrxuImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Luckily, for as daunting as the error may seem, there's a pretty straight forward fix to it.",
        },
      ],
    },
    {
      code: 'process.env.CI = true',
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's set that to ",
        },
        {
          kind: 'code',
          text: 'false',
        },
        {
          kind: 'text',
          text: ' and carry on like the wayward children we are.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'How to Fix',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There are two ways this error may be fixed and it depends on your build setup.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Netlify.toml',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If the build command for your project is handled in the ',
        },
        {
          kind: 'code',
          text: '.toml',
        },
        {
          kind: 'text',
          text: ' file, then the fix can be made there as well by manually setting ',
        },
        {
          kind: 'code',
          text: 'CI',
        },
        {
          kind: 'text',
          text: ' to false inside of our build command.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Note, that the ',
          },
          {
            kind: 'code',
            text: '.toml',
          },
          {
            kind: 'text',
            text: ' file takes precedence over the build settings stored in Netlify.',
          },
        ],
      ],
    },
    {
      code: `[build]\\
 command = "**CI=false &&** yarn build"\\
 publish = "build"`,
      kind: 'code',
      language: 'yaml',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Netlify Build Settings',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If there is not a ',
        },
        {
          kind: 'code',
          text: 'netlify.toml',
        },
        {
          kind: 'text',
          text: ' file in the project, the build settings can be handled directly in Netlify. By navigating to ',
        },
        {
          kind: 'strong',
          text: 'Settings',
        },
        {
          kind: 'text',
          text: ' --- ',
        },
        {
          kind: 'strong',
          text: 'Build & Deploy',
        },
        {
          kind: 'text',
          text: ' --- ',
        },
        {
          kind: 'strong',
          text: 'Continuous Deployment --- Build Settings',
        },
        {
          kind: 'text',
          text: ', you can update the build command to set ',
        },
        {
          kind: 'code',
          text: 'CI=false',
        },
        {
          kind: 'text',
          text: ' for each build.',
        },
      ],
    },
    {
      image: {
        alt: 'Netlify build settings',
        src: buildScreenshot1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'One caveat, in the event that adding ',
        },
        {
          kind: 'code',
          text: 'CI=false',
        },
        {
          kind: 'text',
          text: ' to the build command ',
        },
        {
          kind: 'emphasis',
          text: 'still',
        },
        {
          kind: 'text',
          text: " doesn't work, trying setting ",
        },
        {
          kind: 'code',
          text: 'CI=""',
        },
        {
          kind: 'text',
          text: ' because older versions of ',
        },
        {
          kind: 'code',
          text: 'react-scripts',
        },
        {
          kind: 'text',
          text: ' behave differently and may require an empty string. More information can be found in this thread: ',
        },
        {
          href: 'https://github.community/t/treating-warnings-as-errors-because-process-env-ci-true/18032',
          kind: 'link',
          label:
            'https://github.community/t/treating-warnings-as-errors-because-process-env-ci-true/18032',
        },
      ],
    },
  ],
  date: '2020-06-17',
  slug: 'netlify-deploy-treating-warnings-as-errors',
  summary:
    "Deploying to Netlify can be so streamlined, it's just assumed deployments work. Until they don't.",
  title: 'Netlify Deploy Treating Warnings as Errors',
} satisfies ArticleContent;
