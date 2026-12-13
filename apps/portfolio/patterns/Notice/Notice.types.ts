import type { ReactNode, Ref } from 'react';

export interface NoticeProps {
  /** The text under the title. */
  children: ReactNode;
  /** Whether it went wrong or well, which sets the color and the icon. */
  intent: 'negative' | 'positive';
  /** Lets code move focus to the notice, when what had focus is gone (contact D10). */
  ref?: Ref<HTMLDivElement>;
  /** What happened. It names the notice. */
  title: string;
}

export interface UseNoticeReturn {
  rootProps: { 'aria-labelledby': string; role: 'group'; tabIndex: -1 };
  titleProps: { id: string };
}
