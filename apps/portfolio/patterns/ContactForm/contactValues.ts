import type { ContactValues } from './ContactForm.types';

export interface GetTextOptions {
  formData: FormData;
  name: string;
}

/** @returns A field's text, or an empty string when it's missing or a file. */
export function getText({ formData, name }: GetTextOptions): string {
  const value = formData.get(name);

  return typeof value === 'string' ? value : '';
}

/**
 * Reads what was typed. The server and the form both use it, so both return
 * the same values after a failure (contact D13).
 *
 * @returns The fields' text, exactly as typed.
 */
export function getContactValues(formData: FormData): ContactValues {
  return {
    email: getText({ formData, name: 'email' }),
    message: getText({ formData, name: 'message' }),
    subject: getText({ formData, name: 'subject' }),
  };
}
