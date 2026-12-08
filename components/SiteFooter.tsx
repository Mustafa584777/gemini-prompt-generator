import Image from 'next/image';
import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="bg-white shadow-[0_-4px_24px_-8px_rgba(0,0,0,0.05)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A0A0A]"
            >
              <Image
                src="/logo.png"
                alt="Gemini Prompt Generator"
                width={26}
                height={26}
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-md object-cover shadow-[0_2px_6px_rgba(0,0,0,0.10)]"
              />
              <span className="font-display text-lg font-bold tracking-tight text-[#0A0A0A]">
                Gemini Prompt Generator
              </span>
            </Link>
            <p className="mt-2 text-sm text-[#52525B]">
              Free AI prompt builder for Google Gemini. No login or signup needed.
            </p>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-[#4B4B55]"
          >
            <Link href="/about" className="hover:text-[#0A0A0A] hover:underline">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#0A0A0A] hover:underline">
              Contact
            </Link>
            <Link href="/privacy-policy" className="hover:text-[#0A0A0A] hover:underline">
              Privacy Policy
            </Link>
            <Link href="/disclaimer" className="hover:text-[#0A0A0A] hover:underline">
              Disclaimer
            </Link>
            <Link
              href="/terms-and-conditions"
              className="hover:text-[#0A0A0A] hover:underline"
            >
              Terms &amp; Conditions
            </Link>
          </nav>
        </div>

        <p className="mt-8 text-xs text-[#71717A]">
          © {new Date().getFullYear()} Gemini Prompt Generator. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
