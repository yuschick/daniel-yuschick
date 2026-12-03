import type { CardTitleProps } from './Card.types';
import { getCardPartProps } from './getCardProps';

export const CardTitle = function CardTitle({
  ref: externalRef,
  children,
  ...htmlAttributes
}: CardTitleProps) {
  const { rootProps } = getCardPartProps({ htmlAttributes, part: 'title' });

  return (
    <div ref={externalRef} {...rootProps}>
      {children}
    </div>
  );
};
