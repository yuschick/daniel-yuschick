import type {
  ContactSubject,
  ContactSubjectContent,
} from '@portfolio-content/contact-subjects';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';
import type {
  ChangeEvent,
  Ref,
  RefObject,
  SubmitEventHandler,
  SyntheticEvent,
} from 'react';

/** The fields by `name`, in page order, which is the order focus looks for an error. */
export const CONTACT_FIELDS = ['email', 'subject', 'message'] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];

/** A title and a text for what happened to the message. */
export interface ContactNoticeContent {
  body: ProseParagraph;
  title: string;
}

/** Every string the form shows (contact D1). */
export interface ContactFormContent {
  errors: {
    email: { empty: string; malformed: string };
    message: { empty: string; tooLong: string };
    subject: { empty: string };
  };
  failed: ContactNoticeContent;
  labels: Record<ContactField | 'pending' | 'submit', string>;
  sent: ContactNoticeContent;
}

/** The message of each field with a problem. */
export type ContactErrors = Partial<Record<ContactField, string>>;

/** What was typed, which refills the form without JavaScript (contact D13). */
export type ContactValues = Record<ContactField, string>;

/** What came of a submit. Pending isn't one: React's transition holds it (contact D10). */
export type ContactFormState =
  | { errors: ContactErrors; status: 'invalid'; values: ContactValues }
  | { status: 'failed'; values: ContactValues }
  | { status: 'idle' }
  | { status: 'sent' };

/**
 * The Server Action the form posts to. Its two positional parameters are
 * React's own contract for `useActionState`, so they can't be one object
 * (TS-03).
 */
export type ContactFormAction = (
  state: ContactFormState,
  formData: FormData,
) => Promise<ContactFormState>;

export interface ContactFormProps {
  /** Passed in, so the pattern never imports server code. */
  action: ContactFormAction;
  content: ContactFormContent;
  /** The subject the page's URL chose, which also turns the hint on (contact D6, D7). */
  initialSubject?: ContactSubject;
  subjects: Record<ContactSubject, ContactSubjectContent>;
}

export interface ContactNoticeProps {
  content: ContactNoticeContent;
  /** Whether it went wrong or well. */
  intent: 'negative' | 'positive';
  /** Lets the form move focus to the notice that replaces it (contact D10). */
  ref?: Ref<HTMLDivElement>;
}

/** Any of the form's controls. */
export type ContactControl =
  HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** What each field takes from the hook. */
export interface ContactFieldProps {
  defaultValue?: string;
  errorMessage?: string;
  name: ContactField;
  onChange: (event: ChangeEvent<ContactControl>) => void;
  onInvalid: (event: SyntheticEvent<ContactControl>) => void;
}

export interface UseContactFormReturn {
  emailProps: ContactFieldProps;
  /** The fields' wrapper, out of reach while the message is on its way (contact D10). */
  fieldsProps: { inert: boolean };
  formProps: {
    action: (formData: FormData) => void;
    onSubmit: SubmitEventHandler<HTMLFormElement>;
    ref: RefObject<HTMLFormElement | null>;
  };
  isPending: boolean;
  messageProps: ContactFieldProps & { description?: string };
  /** The sent notice, which takes focus from the Button it replaces. */
  noticeRef: RefObject<HTMLDivElement | null>;
  status: ContactFormState['status'];
  subjectProps: ContactFieldProps;
  submitRef: RefObject<HTMLButtonElement | null>;
}
