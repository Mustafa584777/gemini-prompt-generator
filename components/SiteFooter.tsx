import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E9E2FF] bg-[#FAF8FF]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-tight text-[#1B0E36]"
          >
            PromptLoom
          </Link>
          <p className="mt-1.5 text-sm text-[#6D5B94]">
            Structured Gemini prompt engineering studio. Edge-ready and fast by design.
          </p>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#47356E]"
        >
          <Link href="/#studio" className="hover:text-[#6D28D9] hover:underline">
            Prompt Studio
          </Link>
          <Link href="/#templates" className="hover:text-[#6D28D9] hover:underline">
            Template Library
          </Link>
          <Link href="/#frameworks" className="hover:text-[#6D28D9] hover:underline">
            Frameworks
          </Link>
          <Link href="/#guide" className="hover:text-[#6D28D9] hover:underline">
            FAQ & Guide
          </Link>
          <Link href="/sitemap.xml" className="hover:text-[#6D28D9] hover:underline">
            Sitemap
          </Link>
        </nav>

        <p className="text-xs text-[#6D5B94]">
          © {new Date().getFullYear()} PromptLoom. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
