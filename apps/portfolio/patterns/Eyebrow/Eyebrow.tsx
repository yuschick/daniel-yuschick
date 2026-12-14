import { Typography } from '@dy/react';

import type { EyebrowProps } from './Eyebrow.types';

/** The small uppercase line above a title, such as an article's publication. */
export const Eyebrow = function Eyebrow({
  children,
  intent = 'brand',
}: EyebrowProps) {
  return (
    <Typography casing="uppercase" intent={intent} size="s" weight="strong">
      {children}
    </Typography>
  );
};
