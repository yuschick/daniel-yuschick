import '@dy/css/global.css';
import '../styles/base.css';
import '../styles/compositions.css';

import { FEED_TITLE } from '@portfolio-content/feed';
import { RSS_HREF, site } from '@portfolio-content/site';
import { SiteFooter } from '@portfolio-patterns/SiteFooter';
import { SiteHeader } from '@portfolio-patterns/SiteHeader';
import { COLOR_SCHEME_SCRIPT } from '@portfolio-utils/colorScheme';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';

import inclusiveSans from '@dy/fonts/assets/InclusiveSans-Latin-VariableFont_wght.woff2';
import { Announcer, SkipLink } from '@dy/react';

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

/*
 * Keeps next/image in the JavaScript every page shares. Without a reference
 * here, Turbopack copies it into each route's own file, so a visitor downloads
 * it again on the next page. A bare `import 'next/image'` is removed as unused.
 */
// eslint-disable-next-line @typescript-eslint/no-meaningless-void-operator -- the reference is the point, and the layout has no image to render; TODO: drop it once Turbopack shares a module that several routes import
void Image;

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  /*
   * Otherwise the browser finds the font only once the CSS has loaded, and the
   * late swap from the fallback moves the text. Only the roman: every page
   * uses it above the fold, and few use the italic or the monospace.
   */
  preload(inclusiveSans, {
    as: 'font',
    crossOrigin: 'anonymous',
    type: 'font/woff2',
  });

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
        <SpeedInsights />
      </body>
    </html>
  );
}
