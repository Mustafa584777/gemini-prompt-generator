import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E9E2FF] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-[#1B0E36] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9]"
        >
          PromptLoom
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#47356E] md:flex"
        >
          <Link
            href="/#studio"
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#6D28D9] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9]"
          >
            Studio
          </Link>
          <Link
            href="/#templates"
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#6D28D9] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9]"
          >
            Templates
          </Link>
          <Link
            href="/#frameworks"
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#6D28D9] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9]"
          >
            Frameworks
          </Link>
          <Link
            href="/#guide"
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#6D28D9] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9]"
          >
            Guide
          </Link>
        </nav>

        <div className="flex shrink-0 items-center">
          <Link
            href="/#studio"
            className="shrink-0 whitespace-nowrap rounded-lg bg-[#6D28D9] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#5B21B6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
          >
            Build Prompt
          </Link>
        </div>
      </div>
    </header>
  );
}
