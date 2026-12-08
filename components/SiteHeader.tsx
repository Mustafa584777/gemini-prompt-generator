import Image from 'next/image';
import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-white/95 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.06)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A0A0A]"
        >
          <Image
            src="/logo.png"
            alt="Gemini Prompt Generator"
            width={30}
            height={30}
            referrerPolicy="no-referrer"
            className="h-7 w-7 shrink-0 rounded-lg object-cover shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
            priority
          />
          <span className="font-display text-lg font-bold tracking-tight text-[#0A0A0A] sm:text-xl">
            Gemini Prompt Generator
          </span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#4B4B55] md:flex"
        >
          <Link
            href="/#generator"
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#0A0A0A] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A0A0A]"
          >
            Generator
          </Link>
          <Link
            href="/#examples"
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#0A0A0A] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A0A0A]"
          >
            Examples
          </Link>
          <Link
            href="/#guide"
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#0A0A0A] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A0A0A]"
          >
            Guide
          </Link>
          <Link
            href="/#faq"
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#0A0A0A] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A0A0A]"
          >
            FAQ
          </Link>
        </nav>

        <div className="flex shrink-0 items-center">
          <Link
            href="/#generator"
            className="btn-black-pop shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A]"
          >
            Generate Free
          </Link>
        </div>
      </div>
    </header>
  );
}
