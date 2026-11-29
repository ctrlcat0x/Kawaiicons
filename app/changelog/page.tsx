import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { ReleaseIndex } from "@/components/release-index"
import { PageReveals } from "@/components/page-reveals"
import { SiteHeader } from "@/components/site-header"
import { entries, EntryBody, EntryHeading } from "./entries"

export const metadata: Metadata = {
  title: "Changelog | Kawaiicons",
  description:
    "Kawaiicons releases, new drawings, and project updates, newest first.",
}

const indexItems = entries.map(({ id, label, title, ...entry }) => ({
  id,
  label,
  title,
  ...("date" in entry ? { date: entry.date, dateLabel: entry.dateLabel } : {}),
}))

export default function ChangelogPage() {
  return (
    <PageReveals>
      <a
        href="#changelog"
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:p-3"
      >
        Skip to changelog
      </a>
      <SiteHeader current="/changelog" />
      <main id="changelog" className="site-header-width changelog-feed pb-24">
        <header className="mx-auto w-full max-w-[704px] pt-5 pb-10 sm:pt-7 sm:pb-16 lg:col-start-2 lg:pb-24">
          <h1
            data-reveal={0}
            className="text-[clamp(2.5rem,5vw,3.25rem)] leading-none font-semibold tracking-[-0.065em]"
          >
            Changelog
          </h1>
          <p
            data-reveal={1}
            className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Releases, new drawings, and announcements, newest first.
          </p>
        </header>
        <aside className="mx-auto mb-10 w-full max-w-[704px] lg:col-start-1 lg:row-start-2 lg:mb-0">
          <div className="relative lg:sticky lg:top-24 lg:pt-1">
            <div data-reveal={1}>
              <ReleaseIndex items={indexItems} />
            </div>
          </div>
        </aside>
        <div className="mx-auto grid w-full max-w-[704px] gap-20 sm:gap-28 lg:col-start-2 lg:row-start-2">
          {entries.map((entry, index) => (
            <article
              key={entry.id}
              id={entry.id}
              tabIndex={-1}
              className="scroll-mt-24 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8"
            >
              <EntryHeading entry={entry} latest={index === 0} />
              {index === 0 ? (
                <EntryBody entry={entry} />
              ) : (
                <Link
                  data-reveal={3}
                  href={`/changelog/${entry.id}`}
                  className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-muted-foreground"
                >
                  Read the {entry.label.toLowerCase()} notes{" "}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              )}
            </article>
          ))}
        </div>
      </main>
    </PageReveals>
  )
}
