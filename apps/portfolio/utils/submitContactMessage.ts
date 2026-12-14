import { contact } from '@portfolio-content/contact';
import {
  contactSubjects,
  isContactSubject,
} from '@portfolio-content/contact-subjects';
import { CONTACT_EMAIL } from '@portfolio-content/site';
import type { ContactFormState } from '@portfolio-patterns/ContactForm/ContactForm.types';
import {
  getContactValues,
  getText,
} from '@portfolio-patterns/ContactForm/contactValues';

const RESEND_URL = 'https://api.resend.com/emails';

/** The name an inbox shows. Without one it shows the address's, "onboarding" (contact D12). */
const SENDER_NAME = 'Portfolio Contact';

/** Resend's shared address, until a domain is verified (contact D12). */
const SHARED_ADDRESS = 'onboarding@resend.dev';

/** Resend's name for where a reply goes. */
const REPLY_TO = 'reply_to';

/** How long Resend has to answer, in milliseconds (contact D12). */
const TIMEOUT_MS = 10_000;

/** The longest address and message the server takes (contact D16). */
const EMAIL_LENGTH_MAX = 254;
const MESSAGE_LENGTH_MAX = 10_000;

/** One address, with no control characters, and none that could add a second. */
const EMAIL_PATTERN = /^[^\s\p{Cc}"(),:;<>@]+@[^\s\p{Cc}"(),:;<>@]+$/u;

export interface SubmitContactMessageOptions {
  formData: FormData;
}

interface SendEmailOptions {
  apiKey: string;
  email: string;
  message: string;
  subjectLabel: string;
}

/** @returns What's wrong with an address, if anything. */
function getEmailError(email: string): string | undefined {
  const { empty, malformed } = contact.form.errors.email;

  if (email === '') {
    return empty;
  }

  return email.length <= EMAIL_LENGTH_MAX && EMAIL_PATTERN.test(email)
    ? undefined
    : malformed;
}

/** @returns What's wrong with a message, if anything. */
function getMessageError(message: string): string | undefined {
  const { empty, tooLong } = contact.form.errors.message;

  if (message === '') {
    return empty;
  }

  return message.length <= MESSAGE_LENGTH_MAX ? undefined : tooLong;
}

/** Writes one line to the server's log. Never pass it anything a visitor typed (contact D12). */
function logFailure(reason: string): void {
  process.stderr.write(`Contact: ${reason}\n`);
}

/**
 * Sends the email with Resend. A failure logs only its status or its kind:
 * the response or the error itself could repeat what the visitor typed.
 *
 * @returns Whether Resend took it.
 */
async function sendEmail({
  apiKey,
  email,
  message,
  subjectLabel,
}: SendEmailOptions): Promise<boolean> {
  try {
    const response = await fetch(RESEND_URL, {
      body: JSON.stringify({
        from: `${SENDER_NAME} <${process.env.CONTACT_FROM ?? SHARED_ADDRESS}>`,
        [REPLY_TO]: email,
        subject: `Portfolio: ${subjectLabel}`,
        // Plain text, so nothing a visitor types can be markup
        text: message,
        to: CONTACT_EMAIL,
      }),
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      logFailure(`Resend answered ${String(response.status)}`);
    }

    return response.ok;
  } catch (error) {
    const kind = error instanceof Error ? error.name : 'unknown';

    logFailure(`no answer from Resend (${kind})`);

    return false;
  }
}

/**
 * Checks a contact message and emails it to Daniel (contact D11, D12, D15,
 * D16). It's the logic of `app/contact/sendContactMessage.ts`, kept here so
 * it's tested with the rest of the app's.
 *
 * @returns What came of it, with what was typed unless it was sent.
 */
export async function submitContactMessage({
  formData,
}: SubmitContactMessageOptions): Promise<ContactFormState> {
  // The honeypot: a bot hears that it worked, and nothing is sent
  if (getText({ formData, name: 'website' }) !== '') {
    return { status: 'sent' };
  }

  const values = getContactValues(formData);
  const email = values.email.trim();
  const message = values.message.trim();
  const { subject } = values;
  const emailError = getEmailError(email);
  const messageError = getMessageError(message);

  if (
    emailError !== undefined ||
    messageError !== undefined ||
    !isContactSubject(subject)
  ) {
    return {
      errors: {
        email: emailError,
        message: messageError,
        subject: isContactSubject(subject)
          ? undefined
          : contact.form.errors.subject.empty,
      },
      status: 'invalid',
      values,
    };
  }

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    logFailure('RESEND_API_KEY is not set');

    return { status: 'failed', values };
  }

  const isSent = await sendEmail({
    apiKey,
    email,
    message,
    subjectLabel: contactSubjects[subject].label,
  });

  return isSent ? { status: 'sent' } : { status: 'failed', values };
}
