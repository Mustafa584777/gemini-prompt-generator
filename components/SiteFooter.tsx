import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="bg-white shadow-[0_-4px_24px_-8px_rgba(0,0,0,0.05)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-tight text-[#0A0A0A]"
          >
            Gemini Prompt Generator
          </Link>
          <p className="mt-1.5 text-sm text-[#52525B]">
            Free AI prompt builder for Google Gemini. No login or signup needed.
          </p>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#4B4B55]"
        >
          <Link href="/#generator" className="hover:text-[#0A0A0A] hover:underline">
            Generator
          </Link>
          <Link href="/#how-it-works" className="hover:text-[#0A0A0A] hover:underline">
            How It Works
          </Link>
          <Link href="/#examples" className="hover:text-[#0A0A0A] hover:underline">
            Examples
          </Link>
          <Link href="/#templates" className="hover:text-[#0A0A0A] hover:underline">
            Templates
          </Link>
          <Link href="/#faq" className="hover:text-[#0A0A0A] hover:underline">
            FAQ
          </Link>
          <Link href="/sitemap.xml" className="hover:text-[#0A0A0A] hover:underline">
            Sitemap
          </Link>
        </nav>

        <p className="text-xs text-[#71717A]">
          © {new Date().getFullYear()} Gemini Prompt Generator.
        </p>
      </div>
    </footer>
  );
}
