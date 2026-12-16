import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineMain } from '@storybook/react-vite/node';
import remarkGfm from 'remark-gfm';
import { mergeConfig } from 'vite';

import { metricsPlugin } from './metricsPlugin.ts';

// The folder holding @dy/fonts' CSS and font files, found through its exports.
const fontsDirectory = dirname(
  fileURLToPath(import.meta.resolve('@dy/fonts/inclusive-sans.css')),
);

// The first versions with light-dark(), matching the apps' browserslist, which
// Vite doesn't read. Its older default compiles light-dark() to variables that
// ignore an inline color-scheme, so every Light swatch would show its dark value.
const cssTarget = [
  'chrome123',
  'edge123',
  'firefox120',
  'safari17.5',
  'ios17.5',
];

export default defineMain({
  framework: '@storybook/react-vite',
  // One instance documents every package. Stories are read from source, so a
  // package's own tsconfig paths and CSS Modules apply, not its built output.
  // Foundations pages document the system across packages, so they live here.
  stories: [
    '../src/**/*.mdx',
    '../../../packages/react/src/**/*.mdx',
    '../../../packages/react/src/**/*.stories.@(ts|tsx)',
  ],
  addons: [
    {
      name: '@storybook/addon-docs',
      // MDX 3 leaves out GitHub's Markdown extensions, so tables need this.
      options: {
        mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } },
      },
    },
    '@storybook/addon-a11y',
    // The Design panel, embedding each component's Figma node.
    '@storybook/addon-designs',
    '@storybook/addon-vitest',
  ],
  core: { disableTelemetry: true },
  // Storybook's getting-started checklist, for its own onboarding, not ours.
  features: {
    menuOnboardingChecklist: false,
    sidebarOnboardingChecklist: false,
  },
  // The manager UI is a prebuilt app that can't import CSS, so it gets the
  // fonts as static files, loaded by `managerHead`. Stories import them in
  // `preview.ts` instead.
  // `public` holds the favicon, a copy of the portfolio's app/icon.svg.
  staticDirs: ['../public', { from: fontsDirectory, to: '/dy-fonts' }],
  managerHead: (head) => `${head ?? ''}
    <link rel="icon" href="./favicon.svg" type="image/svg+xml">
    <link rel="preload" href="./dy-fonts/InclusiveSans-Latin-VariableFont_wght.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="./dy-fonts/inclusive-sans.css">
    <link rel="stylesheet" href="./dy-fonts/atkinson-hyperlegible-mono.css">
  `,
  docs: { defaultName: 'Documentation' },
  viteFinal: (viteConfig) =>
    // Resolve each file's imports through its nearest tsconfig.json, so
    // `@package-*` aliases work without Storybook knowing about them.
    mergeConfig(viteConfig, {
      build: { cssTarget },
      // `virtual:dy-metrics`, the summary the AI/Metrics page charts.
      plugins: [metricsPlugin()],
      resolve: { tsconfigPaths: true },
    }),
  // Stories that check behavior or an edge case, rather than show a choice a
  // consumer makes (FS-07). They run as tests and stay one filter click away
  // in the sidebar, but leave the docs pages to the stories worth reading.
  tags: {
    'test-only': { defaultFilterSelection: 'exclude', hideFromAutodocs: true },
  },
  // Storybook reads the order statically, so it must stay an inline literal.
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'Introduction',
        'Foundations',
        'Components',
        ['*', ['Documentation', '*']],
        'Hooks',
        ['*', ['Documentation', '*']],
        'Providers',
        ['*', ['Documentation', '*']],
        'AI',
        // The skills in the order a component meets them, then the rest.
        [
          'Overview',
          'Skills',
          [
            'Sync Tokens',
            'Sync Icons',
            'Spec',
            'Implement',
            'Review',
            'PR',
            'Retro',
            'Tidy',
            'Refresh',
            'Patch',
          ],
          'Agents',
          [
            'Spec Reviewer',
            'Component Reviewer',
            'Pattern Reviewer',
            'Finding Reviewer',
            'Patch Reviewer',
          ],
          'Metrics',
          'Reporter',
        ],
        'Internal',
        ['*', ['*', ['Documentation', '*']]],
        '*',
      ],
    },
  ],
});
