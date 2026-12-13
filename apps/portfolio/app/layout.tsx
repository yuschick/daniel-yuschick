import '@dy/css/global.css';
import '../styles/base.css';
import '../styles/compositions.css';

import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { FEED_TITLE } from '../content/feed';
import { RSS_HREF, site } from '../content/site';
import { Announcer, SiteFooter, SiteHeader, SkipLink } from '../patterns';
import { monoFont } from '../styles/monoFont';

/*
 * The icons and share image are file conventions in this folder (favicon.ico,
 * icon.svg, apple-icon.png, opengraph-image.png), exported from Figma's "Site
 * icons & share image" section (home-shell D17). Next adds their tags.
 */
export const metadata: Metadata = {
  description: site.description,
  metadataBase: new URL(site.url),
  openGraph: { siteName: site.name, type: 'website' },
  title: { default: site.name, template: `%s · ${site.name}` },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    // Next turns smooth scrolling off during a route change when it has this
    <html className={monoFont.variable} data-scroll-behavior="smooth" lang="en">
      <body>
        {/* React moves it to the head. It isn't in `metadata`, because a page's own `alternates` would replace it */}
        <link
          href={RSS_HREF}
          rel="alternate"
          title={FEED_TITLE}
          type="application/rss+xml"
        />
        {/* The site's two live regions come first (media-kit D9) */}
        <Announcer>
          <SkipLink />
          <SiteHeader />
          <main className="page-grid" id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </Announcer>
        <Analytics />
      </body>
    </html>
  );
}
