import type { SiteLink } from '@portfolio-content/site';

export interface PageActionProps {
  action: SiteLink;
  /**
   * `filled` for the page's one main action, `outlined` for one beside it, in
   * an aside.
   *
   * @default 'filled'
   */
  variant?: 'filled' | 'outlined';
}
