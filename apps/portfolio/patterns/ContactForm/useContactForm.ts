'use client';

import { isContactSubject } from '@portfolio-content/contact-subjects';
import { useAnnouncer } from '@portfolio-patterns/Announcer';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';
import {
  type ChangeEvent,
  type SubmitEvent,
  type SyntheticEvent,
  useActionState,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from 'react';

import {
  CONTACT_FIELDS,
  type ContactControl,
  type ContactErrors,
  type ContactField,
  type ContactFieldProps,
  type ContactFormContent,
  type ContactFormProps,
  type ContactFormState,
  type UseContactFormReturn,
} from './ContactForm.types';
import { getContactValues } from './contactValues';

const IDLE: ContactFormState = { status: 'idle' };

interface GetErrorOptions {
  control: ContactControl;
  errors: ContactFormContent['errors'];
  name: ContactField;
}

/** @returns Our words for what the browser's own rules find wrong, if anything (contact D11). */
function getError({
  control: { validity },
  errors,
  name,
}: GetErrorOptions): string | undefined {
  if (validity.valid) {
    return undefined;
  }

  return name === 'email' && !validity.valueMissing
    ? errors.email.malformed
    : errors[name].empty;
}

/** @returns A paragraph as one string, for the live regions. */
function toText(paragraph: ProseParagraph): string {
  return paragraph
    .map((segment) => (segment.kind === 'link' ? segment.label : segment.text))
    .join('');
}

/**
 * ContactForm's states, validation, focus and announcements (contact D10,
 * D11, D13, D14).
 *
 * Without JavaScript the form posts to the action through `useActionState`.
 * With it, `onSubmit` calls the same action itself, because React resets a
 * form after its `action` runs, which would clear a message that didn't send.
 *
 * @returns The props of the form and its fields, the state to show, and the refs focus moves to.
 */
export function useContactForm({
  action,
  content,
  initialSubject,
  subjects,
}: ContactFormProps): UseContactFormReturn {
  const { announce } = useAnnouncer();
  const formRef = useRef<HTMLFormElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  // What came of a submit without JavaScript
  const [actionState, formAction, isActionPending] = useActionState(
    action,
    IDLE,
  );
  // What came of one with it, which is always newer
  const [clientState, setClientState] = useState<ContactFormState>();
  const [isSending, startTransition] = useTransition();
  // The messages the browser's checks have changed since
  const [clientErrors, setClientErrors] = useState<ContactErrors>();

  const isPending = isActionPending || isSending;
  const state = clientState ?? actionState;
  const serverErrors = state.status === 'invalid' ? state.errors : {};
  const errors = clientErrors ?? serverErrors;

  const returnedValues =
    'values' in actionState ? actionState.values : undefined;
  const defaultSubject = isContactSubject(returnedValues?.subject)
    ? returnedValues.subject
    : initialSubject;
  const [subject, setSubject] = useState(defaultSubject);

  const handleOutcome = useEffectEvent((outcome: ContactFormState) => {
    if (outcome.status === 'failed') {
      const { body, title } = content.failed;

      announce({
        message: `${title}. ${toText(body)}`,
        politeness: 'assertive',
      });
    }

    if (outcome.status === 'sent') {
      // Focus reads the title, which names the notice, so only the text is announced
      noticeRef.current?.focus();
      announce({ message: toText(content.sent.body) });
    }

    if (outcome.status === 'invalid') {
      const firstField = CONTACT_FIELDS.find(
        (name) => outcome.errors[name] !== undefined,
      );
      const control =
        firstField && formRef.current?.elements.namedItem(firstField);

      if (control instanceof HTMLElement) {
        control.focus();
      }
    }
  });

  useEffect(() => {
    handleOutcome(state);
  }, [state]);

  const checkControl = ({
    control,
    name,
  }: {
    control: ContactControl;
    name: ContactField;
  }) => {
    const message = getError({ control, errors: content.errors, name });

    setClientErrors((current) => ({
      ...(current ?? serverErrors),
      [name]: message,
    }));
  };

  const getFieldProps = (name: ContactField): ContactFieldProps => ({
    defaultValue: returnedValues?.[name],
    errorMessage: errors[name],
    name,
    onChange: (event: ChangeEvent<ContactControl>) => {
      // Nothing is flagged until a submit flags it
      if (errors[name] !== undefined) {
        checkControl({ control: event.currentTarget, name });
      }
    },
    onInvalid: (event: SyntheticEvent<ContactControl>) => {
      const control = event.currentTarget;

      // Stops the browser's own bubble, and the focus move that comes with it
      event.preventDefault();
      checkControl({ control, name });
      // A submit the browser turns away is still the next submit, so the
      // failed notice goes (contact D10). checkControl keeps the errors.
      setClientState(IDLE);

      if (control.form?.querySelector(':invalid') === control) {
        control.focus();
      }
    },
  });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPending) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    // Enter in a field submits too, and that field is about to go inert
    submitRef.current?.focus();
    setClientErrors(undefined);
    setClientState(IDLE);
    startTransition(async () => {
      let outcome: ContactFormState;

      try {
        outcome = await action(IDLE, formData);
      } catch {
        // A dropped network, or a page older than the deployment. An error
        // boundary would lose the message.
        outcome = { status: 'failed', values: getContactValues(formData) };
      }

      // After an `await`, React needs the update in a transition of its own
      startTransition(() => {
        setClientState(outcome);
      });
    });
  };

  const subjectProps = getFieldProps('subject');

  const handleSubjectChange = (event: ChangeEvent<ContactControl>) => {
    const { value } = event.currentTarget;

    setSubject(isContactSubject(value) ? value : undefined);
    subjectProps.onChange(event);
  };

  return {
    emailProps: getFieldProps('email'),
    fieldsProps: { inert: isPending },
    formProps: { action: formAction, onSubmit: handleSubmit, ref: formRef },
    isPending,
    messageProps: {
      ...getFieldProps('message'),
      // Only for a visitor who arrived with a subject, so the plain form
      // never shifts (contact D7)
      description:
        initialSubject && subject ? subjects[subject].hint : undefined,
    },
    noticeRef,
    status: state.status,
    subjectProps: {
      ...subjectProps,
      defaultValue: defaultSubject,
      onChange: handleSubjectChange,
    },
    submitRef,
  };
}
