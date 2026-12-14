import { Prose } from '@portfolio-patterns/Prose';
import { useId } from 'react';

import { Callout, Typography } from '@dy/react';

import type { ContactNoticeProps } from './ContactForm.types';

/**
 * What came of a message. It's a group named by its title, so ContactForm can
 * move focus to it when it replaces the form (contact D10, D14).
 */
export const ContactNotice = function ContactNotice({
  ref: externalRef,
  content: { body, title },
  intent,
}: ContactNoticeProps) {
  const titleId = useId();

  return (
    <Callout
      aria-labelledby={titleId}
      intent={intent}
      ref={externalRef}
      role="group"
      tabIndex={-1}
    >
      <Typography id={titleId} size="m" weight="strong">
        {title}
      </Typography>
      <Prose paragraphs={[body]} />
    </Callout>
  );
};
