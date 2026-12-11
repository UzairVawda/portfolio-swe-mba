import Link from "next/link";

import { RESUME_DOWNLOAD_NAME, routes } from "@/lib/routes";

// One footer for the whole site. The SWE/MBA cross-link is gone with the
// split it navigated: there is one site now, so there is nowhere to cross to.
export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-rule px-6 sm:px-8 md:px-12 lg:px-16">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center">
        <p className="font-mono">© {new Date().getFullYear()} Uzair Vawda</p>
        <div className="flex items-center gap-6">
          {/* Plain <a>: next/link would prefetch the PDF as a page and 404. */}
          <a
            href={routes.resume}
            download={RESUME_DOWNLOAD_NAME}
            data-testid="footer-resume"
            className="transition-colors hover:text-foreground"
          >
            Resume
          </a>
          <Link
            href="https://github.com/UzairVawda"
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </Link>
          <Link
            href="https://www.linkedin.com/in/uzair-vawda/"
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors hover:text-foreground"
          >
            LinkedIn
          </Link>
        </div>
      </div>
    </footer>
  );
}
