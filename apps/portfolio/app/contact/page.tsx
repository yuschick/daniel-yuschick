import { contact } from '@portfolio-content/contact';
import {
  contactSubjects,
  isContactSubject,
} from '@portfolio-content/contact-subjects';
import { profiles } from '@portfolio-content/profiles';
import { CONTACT_HREF } from '@portfolio-content/site';
import { markdownPages } from '@portfolio-markdown/pages';
import { ContactCall } from '@portfolio-patterns/ContactCall';
import { ContactForm } from '@portfolio-patterns/ContactForm';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { PageMain } from '@portfolio-patterns/PageMain';
import { Profiles } from '@portfolio-patterns/Profiles';
import { Prose } from '@portfolio-patterns/Prose';
import type { Metadata } from 'next';

import { sendContactMessage } from './sendContactMessage';

export const metadata: Metadata = {
  alternates: {
    // Every `?subject=` is the same page (D2)
    canonical: CONTACT_HREF,
    // The page's Markdown twin (D20)
    types: { 'text/markdown': '/contact.md' },
  },
  // The registry's title, so the string has one source (D1)
  title: markdownPages.contact.title,
};

/**
 * Contact: one form for every ask on the site, beside an intro call for
 * anyone who'd rather talk (contact, The page). It renders per request, so
 * the HTML already has the subject its URL chose (D2, D6).
 */
export default async function Contact({ searchParams }: PageProps<'/contact'>) {
  const { subject } = await searchParams;

  return (
    <PageMain>
      <PageLayout
        aside={
          <>
            <PageAside
              description={contact.call.description}
              id={contact.call.id}
              size="s"
              title={contact.call.title}
            >
              <ContactCall action={contact.call.action} />
            </PageAside>
            <PageAside
              description={profiles.description}
              id={profiles.id}
              size="s"
              title={profiles.title}
            >
              <Profiles items={profiles.items} />
            </PageAside>
          </>
        }
        asideSize="s"
        mainSize="prose"
      >
        <PageIntro intro={contact.intro}>
          <Prose paragraphs={contact.intro.body} />
        </PageIntro>
        <ContactForm
          action={sendContactMessage}
          content={contact.form}
          initialSubject={isContactSubject(subject) ? subject : undefined}
          subjects={contactSubjects}
        />
      </PageLayout>
    </PageMain>
  );
}
