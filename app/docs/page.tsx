import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { DocsToc } from "@/components/docs-toc"
import { PageReveals } from "@/components/page-reveals"
import { SiteHeader } from "@/components/site-header"
import { cn } from "@/lib/utils"
import { docsGroups } from "./sections"

export const metadata: Metadata = {
  title: "Documentation | Kawaiicons",
  description:
    "Learn how to copy, customize, and use Kawaiicons in your project.",
}

const toc = docsGroups.map(({ title, topics }) => ({
  title,
  links: topics.map(({ id, title, icon: Icon, color }) => ({
    id,
    title,
    icon: (
      <Icon
        aria-hidden="true"
        className={cn("size-3.5 shrink-0", color)}
        strokeWidth={1.75}
      />
    ),
  })),
}))

export default function DocsPage() {
  return (
    <PageReveals>
      <a
        href="#docs"
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:p-3"
      >
        Skip to documentation
      </a>
      <SiteHeader current="/docs" />
      <main id="docs" className="site-header-width docs-layout pb-24">
        <header className="mx-auto w-full max-w-[704px] pt-5 pb-10 sm:pt-7 sm:pb-16 lg:col-start-2 lg:pb-20">
          <h1
            data-reveal={0}
            className="text-[clamp(2.5rem,5vw,3.25rem)] leading-none font-semibold tracking-[-0.065em]"
          >
            Documentation
          </h1>
          <p
            data-reveal={1}
            className="mt-4 max-w-[62ch] text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Find a drawing, choose the SVG you need, and put it to work in your
            project.
          </p>
        </header>
        <aside className="sticky top-2 z-10 mx-auto mb-7 w-full max-w-[704px] self-start lg:static lg:col-start-1 lg:row-start-2 lg:mb-0 lg:h-full lg:self-stretch">
          <div className="lg:sticky lg:top-24 lg:w-64">
            <div data-reveal={1}>
              <DocsToc groups={toc} />
            </div>
          </div>
        </aside>
        <div className="mx-auto w-full max-w-[704px] min-w-0 lg:col-start-2 lg:row-start-2">
          <div data-reveal={2} className="mb-10 grid gap-2 sm:grid-cols-2">
            {[
              {
                href: "/icons",
                title: "Interface icons",
                description: "Filter by style, category, and color.",
              },
              {
                href: "/logos",
                title: "Brand logos",
                description: "Find an SVG symbol, theme variant, or wordmark.",
              },
            ].map(({ href, title, description }) => (
              <Link
                key={href}
                href={href}
                className="group rounded-2xl bg-muted px-4 py-4 transition-colors hover:bg-muted/70"
              >
                <span className="flex items-center justify-between gap-2 font-semibold">
                  {title}
                  <ArrowUpRight aria-hidden="true" size={15} />
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {description}
                </span>
              </Link>
            ))}
          </div>
          {docsGroups.map(({ title: groupTitle, topics }) => (
            <section
              key={groupTitle}
              aria-label={groupTitle}
              className="docs-group mb-13"
            >
              <h2
                data-reveal={0}
                className="mb-4 text-[12px] font-semibold tracking-[0.06em] text-muted-foreground uppercase"
              >
                {groupTitle}
              </h2>
              {topics.map(({ id, title, icon: Icon, color, content }) => (
                <section
                  key={id}
                  className="docs-section border-t py-9 sm:py-10"
                  aria-labelledby={id}
                >
                  <h3
                    id={id}
                    tabIndex={-1}
                    data-reveal={0}
                    className="flex scroll-mt-24 items-start gap-3 rounded-sm text-[22px] leading-snug font-semibold tracking-[-0.025em] outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn("mt-0.75 size-5 shrink-0", color)}
                      strokeWidth={1.75}
                    />
                    {title}
                  </h3>
                  <div
                    data-reveal={1}
                    className="docs-prose mt-5 grid min-w-0 gap-4 text-[15px] leading-[1.65] text-muted-foreground"
                  >
                    {content}
                  </div>
                </section>
              ))}
            </section>
          ))}
        </div>
      </main>
    </PageReveals>
  )
}
