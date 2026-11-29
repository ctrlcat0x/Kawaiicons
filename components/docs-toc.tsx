"use client"

import { useEffect, useMemo, useRef, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"

import { useActiveSection } from "@/hooks/use-active-section"

export type DocsGroup = {
  title: string
  links: { id: string; title: string; icon: ReactNode }[]
}

export function DocsToc({ groups }: { groups: DocsGroup[] }) {
  const ids = useMemo(
    () => groups.flatMap(({ links }) => links.map(({ id }) => id)),
    [groups]
  )
  const activeId = ids[useActiveSection(ids)]
  const desktop = useRef<HTMLElement>(null)
  const mobile = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const nav = desktop.current
    const current = nav?.querySelector('[aria-current="location"]')
    if (!nav || !current || !nav.clientHeight) return

    const viewport = nav.getBoundingClientRect()
    const row = current.getBoundingClientRect()
    if (row.top < viewport.top) nav.scrollTop -= viewport.top - row.top + 12
    if (row.bottom > viewport.bottom)
      nav.scrollTop += row.bottom - viewport.bottom + 12
  }, [activeId])

  const links = groups.map((group) => (
    <div key={group.title}>
      <p className="px-2.5 pb-1.5 text-[13px] font-semibold">{group.title}</p>
      <ul className="grid gap-0.5">
        {group.links.map(({ id, title, icon }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={activeId === id ? "location" : undefined}
              onClick={(event) => {
                if (event.currentTarget.closest("details") && mobile.current)
                  mobile.current.open = false
              }}
              className="flex min-h-8 items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] leading-snug text-muted-foreground transition-colors hover:bg-muted/55 hover:text-foreground focus-visible:outline-2 aria-[current=location]:bg-muted aria-[current=location]:font-semibold aria-[current=location]:text-foreground motion-reduce:transition-none"
            >
              {icon}
              <span>{title}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  ))

  return (
    <>
      <details
        ref={mobile}
        className="rounded-xl border bg-background lg:hidden"
      >
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          On this page <ChevronDown aria-hidden="true" size={15} />
        </summary>
        <nav
          aria-label="On this page"
          className="grid max-h-[65dvh] gap-5 overflow-y-auto overscroll-contain border-t p-2"
        >
          {links}
        </nav>
      </details>
      <div className="hidden lg:block">
        <p className="mb-3 text-[11px] font-medium tracking-[0.04em] text-muted-foreground uppercase">
          On this page
        </p>
        <nav
          ref={desktop}
          aria-label="On this page"
          className="grid max-h-[calc(100dvh-8rem)] content-start gap-6 overflow-y-auto overscroll-contain p-0.5 pr-2"
        >
          {links}
        </nav>
      </div>
    </>
  )
}
