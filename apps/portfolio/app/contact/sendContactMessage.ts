'use server';

import type { ContactFormState } from '@portfolio-patterns/ContactForm/ContactForm.types';
import { submitContactMessage } from '@portfolio-utils/submitContactMessage';

/**
 * Contact's Server Action, which the form calls with and without JavaScript
 * (contact D12, D13). Its two positional parameters are React's own contract
 * for `useActionState` (TS-03).
 *
 * @param _state - The form's last state, which a message doesn't depend on.
 * @param formData - What the visitor sent.
 * @returns The form's next state.
 */
export async function sendContactMessage(
  _state: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  return submitContactMessage({ formData });
}
