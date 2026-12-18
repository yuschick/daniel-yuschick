'use client';

import { cx } from '@portfolio-utils/cx';

import { Button, Select, Textarea, TextField } from '@dy/react';

import styles from './ContactForm.module.css';
import type { ContactFormProps } from './ContactForm.types';
import { ContactNotice } from './ContactNotice';
import { useContactForm } from './useContactForm';

/**
 * The contact form and its states: default, invalid, pending, failed and sent
 * (contact D10). It's native controls with the browser's own rules, and it
 * works without JavaScript (contact D11, D13).
 */
export const ContactForm = function ContactForm({
  action,
  content,
  // Left undefined, Subject starts empty and there's no hint (contact D6, D7)
  initialSubject,
  subjects,
}: ContactFormProps) {
  const {
    emailProps,
    fieldsProps,
    formProps,
    isPending,
    messageProps,
    noticeRef,
    status,
    subjectProps,
    submitRef,
  } = useContactForm({ action, content, initialSubject, subjects });
  const { failed, labels, sent } = content;

  if (status === 'sent') {
    return <ContactNotice content={sent} intent="positive" ref={noticeRef} />;
  }

  return (
    <form {...formProps} className={cx('stack', styles['contact-form'])}>
      <div {...fieldsProps} className={cx('stack', styles.fields)}>
        <TextField
          {...emailProps}
          autoComplete="email"
          label={labels.email}
          type="email"
        />
        <Select
          {...subjectProps}
          label={labels.subject}
          options={Object.entries(subjects).map(([value, { label }]) => ({
            label,
            value,
          }))}
        />
        <Textarea {...messageProps} label={labels.message} />
        {/* The honeypot: no one can see, tab to or hear it, so only a bot fills it in (contact D15) */}
        <div hidden>
          <input autoComplete="off" name="website" type="text" />
        </div>
      </div>
      {status === 'failed' && (
        <ContactNotice content={failed} intent="negative" />
      )}
      <div className={styles.action}>
        <Button
          intent="brand"
          isPending={isPending}
          pendingText={labels.pending}
          ref={submitRef}
          size="m"
          type="submit"
          variant="filled"
        >
          {labels.submit}
        </Button>
      </div>
    </form>
  );
};
