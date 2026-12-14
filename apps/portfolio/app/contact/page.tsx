import { contact } from '@portfolio-content/contact';
import {
  contactSubjects,
  isContactSubject,
} from '@portfolio-content/contact-subjects';
import { profiles } from '@portfolio-content/profiles';
import { ContactForm } from '@portfolio-patterns/ContactForm';
import { PageAction } from '@portfolio-patterns/PageAction';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { PageMain } from '@portfolio-patterns/PageMain';
import { Profiles } from '@portfolio-patterns/Profiles';
import { Prose } from '@portfolio-patterns/Prose';
import { pageMetadata } from '@portfolio-utils/pageMetadata';

import { sendContactMessage } from './sendContactMessage';

// Every `?subject=` is the same page, so they share its canonical URL (D2)
export const metadata = pageMetadata({ slug: 'contact' });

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
              <PageAction action={contact.call.action} variant="outlined" />
            </PageAside>
            <Profiles {...profiles} />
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
