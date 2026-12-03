import type { CardContentProps } from './Card.types';
import { getCardPartProps } from './getCardProps';

export const CardContent = function CardContent({
  ref: externalRef,
  children,
  ...htmlAttributes
}: CardContentProps) {
  const { rootProps } = getCardPartProps({ htmlAttributes, part: 'content' });

  return (
    <div ref={externalRef} {...rootProps}>
      {children}
    </div>
  );
};
