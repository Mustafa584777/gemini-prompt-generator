import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Read how Gemini Prompt Generator handles prompt inputs, browser-local history, cookies, and contact form messages.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function PrivacyPolicyPage() {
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

        <article className="card-shadow mt-6 rounded-3xl p-7 sm:p-10 lg:p-12">
          <p className="text-xs font-medium text-[#71717A]">
            Last updated: December 7, 2026
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4B4B55]">
            Your privacy matters to us. This Privacy Policy explains what information is
            processed when you visit and use Gemini Prompt Generator
            (geminipromptgenerator.online).
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4B4B55] sm:text-base">
            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                1. No Account or Login Required
              </h2>
              <p className="mt-2">
                We do not require you to create an account, sign in, or share personal
                details to use the prompt generator tool.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                2. Prompt Inputs &amp; AI Processing
              </h2>
              <p className="mt-2">
                When you click Generate Prompt, the text you enter is sent securely to our
                server endpoint solely to generate a structured prompt using AI models. We
                do not sell your prompt inputs or publish them publicly. Please avoid
                entering confidential, financial, medical, or personally identifiable
                information into your prompt ideas.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                3. Local Browser Storage (History)
              </h2>
              <p className="mt-2">
                To give you quick access to recent prompts, your generated history is saved
                locally inside your own browser using{' '}
                <code className="font-mono-code text-xs text-[#0A0A0A]">localStorage</code>.
                This data stays on your device and can be deleted at any time from the
                History drawer or by clearing your browser storage.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                4. Contact Form Submissions
              </h2>
              <p className="mt-2">
                If you voluntarily submit a message through our{' '}
                <Link
                  href="/contact"
                  className="font-semibold text-[#0A0A0A] underline underline-offset-4"
                >
                  contact page
                </Link>
                , we collect only the name, email address, subject, and message you provide
                in order to respond to your inquiry. We never share or sell contact form
                details to third-party marketers.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                5. Technical Logs &amp; Security
              </h2>
              <p className="mt-2">
                Our hosting infrastructure (Cloudflare) may temporarily process standard
                request metadata such as IP addresses, user-agent strings, and timestamps
                to protect the site from abuse, bots, and denial-of-service attacks.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                6. Third-Party Links
              </h2>
              <p className="mt-2">
                Our website may reference external products or websites. We are not
                responsible for the privacy practices or content of third-party services.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                7. Policy Updates &amp; Questions
              </h2>
              <p className="mt-2">
                We may update this Privacy Policy periodically. Any changes take effect
                once posted on this page. For privacy-related questions, please contact us
                via our{' '}
                <Link
                  href="/contact"
                  className="font-semibold text-[#0A0A0A] underline underline-offset-4"
                >
                  contact form
                </Link>
                .
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
