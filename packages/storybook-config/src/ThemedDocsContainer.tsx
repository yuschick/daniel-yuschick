import { DocsContainer } from '@storybook/addon-docs/blocks';
import type { DocsContainerProps } from '@storybook/addon-docs/blocks';
import { useSyncExternalStore } from 'react';

import { readColorScheme, subscribeToColorScheme } from './colorScheme';
import { DEFAULT_COLOR_SCHEME, themes } from './theme';

/**
 * Storybook's docs container, in the theme of the scheme the toolbar's toggle
 * picked, so docs pages switch with the stories on them.
 */
export const ThemedDocsContainer = function ThemedDocsContainer({
  children,
  context,
}: React.PropsWithChildren<DocsContainerProps>) {
  const colorScheme = useSyncExternalStore(
    subscribeToColorScheme,
    readColorScheme,
    () => DEFAULT_COLOR_SCHEME,
  );

  return (
    <DocsContainer context={context} theme={themes[colorScheme]}>
      {children}
    </DocsContainer>
  );
};
