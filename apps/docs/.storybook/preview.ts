// The docs app supplies the global CSS, as every app that uses @dy/react
// does: the reset, the fonts and the tokens, then its own canvas styles.
import '@dy/css/global.css';
import './preview.css';

import { definePreview } from '@storybook/react-vite';
import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';

import { previewAnnotations } from '@dy/storybook-config/preview';

// Vercel Web Analytics and Speed Insights, everywhere but the story tests:
// Vitest runs in its `test` mode, where they would only log and make network
// calls.
if (import.meta.env.MODE !== 'test') {
  inject();
  injectSpeedInsights();
}

/*
 * The stories' preview lives in @dy/storybook-config, so the library never
 * depends on this app. Storybook builds the sidebar by parsing this file
 * rather than running it, and only reads tags written here as a literal, so
 * the shared preview's tags are repeated here: autodocs gives every component
 * its Documentation page (FS-07). Everything else comes from the stories'
 * preview.
 */
export default definePreview({ ...previewAnnotations, tags: ['autodocs'] });
