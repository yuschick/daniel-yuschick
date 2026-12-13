export interface BackButtonProps {
  /** The button's visible text, which is also its name. */
  label: string;
}

export interface UseBackButtonReturn {
  buttonProps: { onClick: () => void };
  /**
   * Whether there's a page to go back to. `undefined` on the server and in
   * the first client render, before the browser's history can be read.
   */
  canGoBack: boolean | undefined;
}
