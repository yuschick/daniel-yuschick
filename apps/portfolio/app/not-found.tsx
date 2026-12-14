import { notFound } from '@portfolio-content/not-found';
import { NotFoundIntro } from '@portfolio-patterns/NotFoundIntro';
import { PageMain } from '@portfolio-patterns/PageMain';
import { RhubarbPatch } from '@portfolio-patterns/RhubarbPatch';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: notFound.pageTitle };

/**
 * The page for every address the site doesn't have, and every unknown article,
 * case study or page number (not-found D5). Next answers with a 404 status and
 * `noindex`.
 */
export default function NotFound() {
  return (
    <PageMain backdrop={<RhubarbPatch />} colorScheme="dark">
      <NotFoundIntro notFound={notFound} />
    </PageMain>
  );
}
