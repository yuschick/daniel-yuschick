import { useResolvedId } from '@portfolio-utils/useResolvedId';

import type { UseNoticeReturn } from './Notice.types';

/**
 * Names the Notice by its title, and lets code move focus to it (contact D10).
 *
 * @returns The props for the Notice and its title.
 */
export function useNotice(): UseNoticeReturn {
  const titleId = useResolvedId();

  return {
    rootProps: { 'aria-labelledby': titleId, role: 'group', tabIndex: -1 },
    titleProps: { id: titleId },
  };
}
