import type { CardMediaProps } from './Card.types';
import { getCardMediaProps } from './getCardProps';

export const CardMedia = function CardMedia({
  ref: externalRef,
  children,
  objectFit = 'cover',
  ...htmlAttributes
}: CardMediaProps) {
  const { rootProps } = getCardMediaProps({ htmlAttributes, objectFit });

  return (
    <div ref={externalRef} {...rootProps}>
      {children}
    </div>
  );
};
