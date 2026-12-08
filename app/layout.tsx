import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import { CANONICAL_ORIGIN, SITE_META } from '@/lib/site-config';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_ORIGIN),
  title: {
    default: SITE_META.title,
    template: `%s | ${SITE_META.name}`,
  },
  description: SITE_META.description,
  keywords: [...SITE_META.keywords],
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  alternates: {
    canonical: `${CANONICAL_ORIGIN}/`,
  },
  openGraph: {
    title: SITE_META.title,
    description: SITE_META.description,
    url: `${CANONICAL_ORIGIN}/`,
    siteName: SITE_META.name,
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: '/logo.png',
        width: 256,
        height: 256,
        alt: 'Gemini Prompt Generator Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_META.title,
    description: SITE_META.description,
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_META.name,
    url: `${CANONICAL_ORIGIN}/`,
    image: `${CANONICAL_ORIGIN}/logo.png`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript',
    description: SITE_META.description,
    isAccessibleForFree: true,
    featureList: [
      'Instant idea-to-prompt generation for Google Gemini',
      'Free with no login or signup required',
      'Automatic fast model fallback',
      'Private browser-local prompt history',
      'One-click copy to clipboard',
    ],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="min-h-screen bg-[#F7F7F8] text-[#0A0A0A] antialiased"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
