import { readStyle } from './readStyle';

export interface ReadTokenColorOptions {
  /** Where to put the probe, usually the story's `canvasElement`, so the story's theme applies. */
  container: HTMLElement;
  /** A color token, such as `--dy-color-border-focus`. */
  token: string;
}

/**
 * Resolves a color token to the value it renders as, so a story can compare a
 * component's color with it in either theme.
 *
 * @param options - The container to put the probe in and the token to read.
 * @returns The token's computed color.
 */
export function readTokenColor({
  container,
  token,
}: ReadTokenColorOptions): string {
  const probe = document.createElement('div');
  probe.style.color = `var(${token})`;
  container.append(probe);
  const color = readStyle({ cssProperty: 'color', element: probe });
  probe.remove();
  return color;
}
