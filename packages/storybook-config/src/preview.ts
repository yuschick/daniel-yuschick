import addonA11y from '@storybook/addon-a11y';
import type { A11yParameters } from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';

import { theme } from './theme';

/**
 * The addons and parameters every story gets. The docs app's config folder
 * builds its preview from these too, adding the global CSS and the project's
 * tags, which Storybook only reads from the config folder.
 */
export const previewAnnotations = {
  addons: [addonDocs(), addonA11y()],
  parameters: {
    a11y: {
      // Axe violations fail the story's test (A11Y-14).
      test: 'error',
    } satisfies A11yParameters,
    controls: { expanded: true },
    // Documentation pages use the same theme as the manager UI.
    docs: { theme },
  },
};

/**
 * The Storybook preview every story is written against. Stories import it to
 * build their meta and stories (CSF 4), so the library never depends on the
 * docs app.
 */
export const preview = definePreview(previewAnnotations);
