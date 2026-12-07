import '@dy/css/global.css';
import '../styles/base.css';
import '../styles/compositions.css';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { site } from '../content/site';
import { SiteFooter, SiteHeader, SkipLink } from '../patterns';

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SkipLink />
        <SiteHeader />
        <main className="page-grid" id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
