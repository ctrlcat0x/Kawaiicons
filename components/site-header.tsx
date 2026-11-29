import Link from "next/link"
import { BellRing } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

const headerLinks = [
  { label: "Icons", href: "/icons" },
  { label: "Logos", href: "/logos" },
  { label: "Docs", href: "/docs" },
  { label: "Agent Skill", href: "/docs#agent-skill" },
  { label: "Changelog", href: "/changelog" },
]

export function Brand() {
  return (
    <Link
      href="/"
      data-reveal={0}
      className="inline-flex w-fit items-center gap-2.5 text-[19px] font-bold tracking-[-0.055em]"
    >
      <span className="grid size-8 place-items-center rounded-[10px] bg-primary text-primary-foreground">
        <BellRing
          aria-hidden="true"
          className="size-[17px]"
          strokeWidth={2.4}
        />
      </span>
      Kawaiicons
    </Link>
  )
}

export function SiteHeader({
  current,
}: {
  current?: "/docs" | "/changelog" | "/icons" | "/logos"
}) {
  return (
    <header className="site-header-width flex min-h-20 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-4">
      <Brand />
      <nav
        aria-label="Main navigation"
        className="flex flex-wrap items-center gap-0.5 sm:gap-1"
      >
        {headerLinks.map(({ label, href }, index) => {
          const isCurrent = current === href
          return (
            <Link
              key={href}
              data-reveal={index + 1}
              href={href}
              aria-current={isCurrent ? "page" : undefined}
              className={buttonVariants({
                variant: isCurrent ? "secondary" : "ghost",
                size: "lg",
              })}
            >
              {label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
