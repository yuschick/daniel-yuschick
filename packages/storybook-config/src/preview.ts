import addonA11y from '@storybook/addon-a11y';
import type { A11yParameters } from '@storybook/addon-a11y';
import addonDesigns from '@storybook/addon-designs';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
import type { Globals } from 'storybook/internal/types';

import { followColorSchemeGlobal, syncColorScheme } from './colorScheme';
import { ComponentDocsPage } from './ComponentDocsPage';
import { COLOR_SCHEME_GLOBAL, DEFAULT_COLOR_SCHEME } from './theme';
import { ThemedDocsContainer } from './ThemedDocsContainer';

/**
 * The addons and parameters every story gets. The docs app's config folder
 * builds its preview from these too, adding the global CSS and the project's
 * tags, which Storybook only reads from the config folder.
 */
export const previewAnnotations = {
  addons: [addonDocs(), addonA11y(), addonDesigns()],
  // Stories carry the tags of the preview they import, so this must match the
  // docs app's config folder, which Storybook reads statically. Without it a
  // docs page finds no primary story, and loses its preview and props table.
  tags: ['autodocs'],
  // The toolbar's theme toggle sets this global; it has no toolbar of its
  // own. Tests have no toolbar: the docs app's Vitest config runs every story
  // twice, once per scheme, by setting it in each project's initialGlobals.
  globalTypes: {
    [COLOR_SCHEME_GLOBAL]: {
      description: 'The color scheme stories and docs pages render in',
    },
  },
  initialGlobals: { [COLOR_SCHEME_GLOBAL]: DEFAULT_COLOR_SCHEME },
  // Applies the scheme before the story renders, so axe checks it in the
  // scheme its test names, not whichever one ran before.
  beforeEach: ({ globals }: { globals: Globals }) => {
    followColorSchemeGlobal(globals);
  },
  parameters: {
    a11y: {
      // Axe violations fail the story's test (A11Y-14).
      test: 'error',
    } satisfies A11yParameters,
    controls: { expanded: true },
    // Documentation pages use the manager UI's theme, in the toggle's scheme.
    docs: {
      container: ThemedDocsContainer,
      page: ComponentDocsPage,
      // Every page lists its sections beside it, story names included.
      toc: { headingSelector: 'h2, h3', title: 'On this page' },
    },
  },
};

/**
 * The Storybook preview every story is written against. Stories import it to
 * build their meta and stories (CSF 4), so the library never depends on the
 * docs app.
 */
export const preview = definePreview(previewAnnotations);

syncColorScheme();
