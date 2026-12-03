import type { CardProps } from './Card.types';
import { CardActions } from './CardActions';
import { CardContent } from './CardContent';
import { CardMedia } from './CardMedia';
import { CardTitle } from './CardTitle';
import { getCardProps } from './getCardProps';

export const Card = function Card({
  ref: externalRef,
  children,
  ...htmlAttributes
}: CardProps) {
  const { rootProps } = getCardProps({ children, htmlAttributes });

  return (
    <div ref={externalRef} {...rootProps}>
      {children}
    </div>
  );
};

// The parts are static properties, so consumers write Card.Title and so on (FS-04).
Card.Media = CardMedia;
Card.Title = CardTitle;
Card.Content = CardContent;
Card.Actions = CardActions;
