import '@dy/css/global.css';
import '../styles/base.css';
import '../styles/compositions.css';

import { FEED_TITLE } from '@portfolio-content/feed';
import { RSS_HREF, site } from '@portfolio-content/site';
import { Announcer } from '@portfolio-patterns/Announcer';
import { SiteFooter } from '@portfolio-patterns/SiteFooter';
import { SiteHeader } from '@portfolio-patterns/SiteHeader';
import { SkipLink } from '@portfolio-patterns/SkipLink';
import { COLOR_SCHEME_SCRIPT } from '@portfolio-utils/colorScheme';
import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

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
    // Next turns smooth scrolling off during a route change when it has
    // `data-scroll-behavior`. The script below adds an attribute before React
    // hydrates, which `suppressHydrationWarning` expects, on this element only
    <html data-scroll-behavior="smooth" lang="en" suppressHydrationWarning>
      <head>
        {/* Runs before the first paint, so a saved theme never flashes (home-shell D20) */}
        <script
          // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml, @typescript-eslint/naming-convention -- React escapes a script's children, `__html` is React's name, and the script is a constant with no input; TODO: drop it if React gets a safe way to write an inline script
          dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_SCRIPT }}
        />
      </head>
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
