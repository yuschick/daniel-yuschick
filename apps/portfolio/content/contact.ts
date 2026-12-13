import type { ContactFormContent } from '@portfolio-patterns/ContactForm/ContactForm.types';
import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';

import { CONTACT_EMAIL, INTRO_CALL_HREF, type SiteLink } from './site';

/** Everything Contact shows, which the page and its Markdown twin both read (contact D1). */
export interface ContactContent {
  /** The "Rather call?" aside. */
  call: {
    action: SiteLink;
    description: string;
    id: string;
    title: string;
  };
  form: ContactFormContent;
  intro: PageIntroContent & { body: ProseParagraph[] };
  /** The twin's paragraph, since a twin can't hold the form (D20). */
  markdownBody: ProseParagraph;
  /** The twin's heading over the list of subjects (D20). */
  subjectsTitle: string;
}

const emailLink = {
  href: `mailto:${CONTACT_EMAIL}`,
  kind: 'link',
  label: CONTACT_EMAIL,
} as const;

const introCallLink = {
  href: INTRO_CALL_HREF,
  kind: 'link',
  label: 'book an intro call',
} as const;

/** Contact's copy, exactly as typed in Figma, curly apostrophes included (contact, Content). */
export const contact = {
  call: {
    action: { href: INTRO_CALL_HREF, label: 'Book an intro call' },
    description:
      'Take 30 minutes to walk me through your team, the system and your timeline.',
    id: 'rather-call',
    title: 'Rather call?',
  },
  form: {
    errors: {
      email: {
        empty: 'Enter your email address so I can write back.',
        malformed: 'Enter a full email address, like name@example.com.',
      },
      message: {
        empty: 'Write a message before you send it.',
        tooLong: 'Keep your message under 10,000 characters.',
      },
      subject: { empty: 'Choose the subject that fits best.' },
    },
    failed: {
      body: [
        {
          kind: 'text',
          text: 'Everything you wrote is still here, so please try again. If it keeps failing, email me at ',
        },
        emailLink,
        { kind: 'text', text: '.' },
      ],
      title: 'Your message didn’t send',
    },
    labels: {
      email: 'Email',
      message: 'Message',
      pending: 'Sending…',
      subject: 'Subject',
      submit: 'Send message',
    },
    sent: {
      body: [
        {
          kind: 'text',
          text: 'Thanks for reaching out. It’s in my inbox, and I’ll write back to the email address you gave me.',
        },
      ],
      title: 'Your message made it',
    },
  },
  intro: {
    body: [
      [
        {
          kind: 'text',
          text: 'Complete the form and your message lands straight in my inbox. If you’d rather talk it through, ',
        },
        introCallLink,
        { kind: 'text', text: '.' },
      ],
    ],
    eyebrow: 'Contact',
    lede: 'Big plans, small questions and half-formed ideas are all welcome. Pick a subject and let’s talk.',
    title: 'Let’s talk',
  },
  markdownBody: [
    { kind: 'text', text: 'Email me at ' },
    emailLink,
    {
      kind: 'text',
      text: ' and your message lands straight in my inbox. If you’d rather talk it through, ',
    },
    introCallLink,
    { kind: 'text', text: '.' },
  ],
  subjectsTitle: 'Subjects',
} satisfies ContactContent;
