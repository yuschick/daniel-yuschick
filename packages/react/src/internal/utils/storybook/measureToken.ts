export interface MeasureTokenOptions {
  /** Where to lay out the probe, usually the story's `canvasElement`, so the story's styles apply. */
  container: HTMLElement;
  /** A length token, such as `--dy-size-icon-m`. */
  token: string;
}

/**
 * Resolves a length token to the pixels it renders at, by laying out a probe
 * whose inline size is that token. Stories compare a component's size with it,
 * so a `rem` token is measured at the page's current root size.
 *
 * @param options - The container to lay the probe out in and the token to measure.
 * @returns The token's rendered size in CSS pixels.
 */
export function measureToken({
  container,
  token,
}: MeasureTokenOptions): number {
  const probe = document.createElement('div');
  probe.style.inlineSize = `var(${token})`;
  container.append(probe);
  const size = probe.offsetWidth;
  probe.remove();
  return size;
}
