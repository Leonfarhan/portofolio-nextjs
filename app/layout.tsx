import type { Metadata } from 'next';
import { PortfolioProvider } from '@/components/layout/PortfolioProvider';
import { site } from '@/data/site';
import { jetbrainsMono, oswald } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.displayName} | ${site.role}`, template: `%s | ${site.displayName}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.displayName, images: ['/og.png'] },
  twitter: { card: 'summary_large_image' },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.displayName,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.email}`,
  sameAs: site.socials.map((s) => s.href),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-motion="full" className={`${oswald.variable} ${jetbrainsMono.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          SKIP TO CONTENT
        </a>
        <PortfolioProvider>
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </PortfolioProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}
