import type { CardActionsProps } from './Card.types';
import { getCardPartProps } from './getCardProps';

export const CardActions = function CardActions({
  ref: externalRef,
  children,
  ...htmlAttributes
}: CardActionsProps) {
  const { rootProps } = getCardPartProps({ htmlAttributes, part: 'actions' });

  return (
    <div ref={externalRef} {...rootProps}>
      {children}
    </div>
  );
};
