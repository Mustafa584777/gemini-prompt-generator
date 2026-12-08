import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ContactForm } from '@/components/ContactForm';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Send feedback, report a bug, or ask a question about Gemini Prompt Generator using our secure contact form.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#0A0A0A]">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4B4B55] hover:text-[#0A0A0A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Generator</span>
        </Link>

        <header className="mt-6 pb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-balance text-[#0A0A0A] sm:text-4xl">
            Contact Us
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#4B4B55]">
            Have a question, feature suggestion, or issue to report? Send us a message
            using the form below and we will get back to you.
          </p>
        </header>

        <ContactForm />
      </main>

      <SiteFooter />
    </div>
  );
}
