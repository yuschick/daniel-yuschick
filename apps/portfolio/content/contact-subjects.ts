import { CONTACT_HREF } from './site';

/** One thing a message can be about (contact D6). */
export interface ContactSubjectContent {
  /** What helps Daniel answer: shown under "Message" when a link chose the subject (D7). */
  hint: string;
  /** The option's text, and the email's subject. */
  label: string;
}

/**
 * The subjects, keyed by their `?subject=` value, in Figma's order. The
 * select, the links to the form, the email and the Markdown twin all read
 * this one list (contact D6).
 */
export const contactSubjects = {
  speaking: {
    hint: 'Share the event, date, audience and travel details.',
    label: 'Speaking',
  },
  writing: {
    hint: 'Share the publication, topic and deadline.',
    label: 'Writing',
  },
  press: {
    hint: 'Share the show or publication, the topic and when you’d like to talk.',
    label: 'Podcasts and press',
  },
  work: {
    hint: 'Tell me about the team, the role or project, and your timeline.',
    label: 'Work',
  },
  accessibility: {
    hint: 'Tell me what happened, which page you were on and what you were using.',
    label: 'Accessibility',
  },
  other: {
    hint: 'Share as much or as little as you know.',
    label: 'Something else',
  },
} satisfies Record<string, ContactSubjectContent>;

export type ContactSubject = keyof typeof contactSubjects;

/**
 * Tells whether a value from a URL or a form is a subject's. Own keys only,
 * so `toString` isn't one.
 *
 * @param value - Anything a visitor could send.
 * @returns `true` for a key of `contactSubjects`.
 */
export function isContactSubject(value: unknown): value is ContactSubject {
  return typeof value === 'string' && Object.hasOwn(contactSubjects, value);
}

export interface ContactHrefOptions {
  subject: ContactSubject;
}

/** @returns The form's link with the subject already chosen (contact D8). */
export function contactHref({ subject }: ContactHrefOptions): string {
  return `${CONTACT_HREF}?subject=${subject}`;
}
