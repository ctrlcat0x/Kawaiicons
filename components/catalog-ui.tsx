"use client"

/* Catalog art is served as SVG from our own route. Keep it as an image so the markup stays out of the page DOM. */
/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { ArrowUpRight, Search, X } from "lucide-react"
import { useEffect, useRef, useState, type Key, type ReactNode } from "react"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function CatalogIntro({ type }: { type: "icons" | "logos" }) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 pt-3 pb-4 sm:items-end sm:pt-5 sm:pb-6">
      <div data-reveal={0}>
        <h1 className="text-3xl leading-none font-semibold tracking-[-0.045em] sm:text-4xl">
          {type === "icons" ? "Interface icons" : "Brand logos"}
        </h1>
        <p className="mt-2 hidden max-w-xl text-sm text-muted-foreground sm:block">
          {type === "icons"
            ? "Browse the collection by category, style, and color."
            : "Browse company and product logos, wordmarks, and theme variants."}
        </p>
      </div>
      <Link
        href={type === "icons" ? "/logos" : "/icons"}
        className={buttonVariants({ variant: "outline", size: "lg" })}
        data-reveal={1}
      >
        {type === "icons" ? "Browse logos" : "Browse icons"}{" "}
        <ArrowUpRight data-icon="inline-end" />
      </Link>
    </header>
  )
}

export function countCategories<T>(
  items: T[],
  categories: (item: T) => string[]
) {
  const counts = new Map<string, number>()
  for (const item of items) {
    for (const category of new Set(categories(item))) {
      counts.set(category, (counts.get(category) ?? 0) + 1)
    }
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b))
}

export function CatalogSidebar({
  choices,
  value,
  onChange,
}: {
  choices: [string, number][]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <aside data-reveal={0} className="min-h-0">
      <div className="catalog-scroll hidden h-full overflow-y-auto overscroll-contain pb-3 lg:block">
        <nav aria-label="Categories" className="grid gap-0.5">
          {choices.map(([name, count]) => (
            <button
              key={name}
              type="button"
              aria-pressed={value === name}
              onClick={() => onChange(name)}
              className="flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
            >
              <span>{name}</span>
              <span className="rounded-md border bg-background px-1.5 text-[11px] text-muted-foreground tabular-nums">
                {count}
              </span>
            </button>
          ))}
        </nav>
      </div>
      <label className="flex items-center gap-3 text-sm lg:hidden">
        Category
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2"
        >
          {choices.map(([name, count]) => (
            <option key={name} value={name}>
              {name} ({count})
            </option>
          ))}
        </select>
      </label>
    </aside>
  )
}

export function CatalogResults<T>({
  items,
  batchSize,
  itemKey,
  renderItem,
  empty,
  gridClassName,
  label,
}: {
  items: T[]
  batchSize: number
  itemKey: (item: T) => Key
  renderItem: (item: T) => ReactNode
  empty: ReactNode
  gridClassName: string
  label: string
}) {
  const pane = useRef<HTMLDivElement>(null)
  const sentinel = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(batchSize)
  const [scrolled, setScrolled] = useState(false)
  const reduced = usePrefersReducedMotion()
  const hasMore = count < items.length

  useEffect(() => {
    if (!hasMore || !pane.current || !sentinel.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          setCount((current) => current + batchSize)
        }
      },
      { root: pane.current, rootMargin: "0px 0px 550px" }
    )
    observer.observe(sentinel.current)
    return () => observer.disconnect()
  }, [batchSize, count, hasMore])

  useEffect(() => {
    const root = pane.current
    if (!root || reduced) return
    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !(target instanceof HTMLElement)) continue
          if (target.contains(document.activeElement)) {
            target.dataset.revealed = "done"
          } else {
            target.style.setProperty(
              "--reveal-delay",
              `${Math.min(order++, 6) * 36}ms`
            )
            target.dataset.revealed = "running"
          }
          observer.unobserve(target)
        }
      },
      { root }
    )
    root
      .querySelectorAll("[data-catalog-item]:not([data-revealed])")
      .forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [count, items, reduced])

  return (
    <div className="relative isolate min-h-0 flex-1">
      <div
        ref={pane}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={(event) => {
          const belowTop = event.currentTarget.scrollTop > 2
          if (belowTop !== scrolled) setScrolled(belowTop)
        }}
        className="catalog-scroll h-full overflow-y-auto overscroll-contain px-0.5 pb-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {items.length ? (
          <ul className={gridClassName}>
            {items.slice(0, count).map((item) => (
              <li
                key={itemKey(item)}
                data-catalog-item
                className="flex min-w-0 flex-col"
                onAnimationEnd={(event) => {
                  if (event.target === event.currentTarget)
                    event.currentTarget.dataset.revealed = "done"
                }}
              >
                {renderItem(item)}
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            {empty}
          </div>
        )}
        {hasMore && <div ref={sentinel} className="h-px" aria-hidden="true" />}
      </div>
      <div
        aria-hidden="true"
        data-scrolled={scrolled}
        className="pointer-events-none absolute inset-x-0 top-0 z-1 h-10 bg-linear-to-b from-background via-background/65 to-transparent opacity-0 data-[scrolled=true]:opacity-100 motion-safe:transition-opacity"
      />
    </div>
  )
}

export function CatalogSearch({
  query,
  onChange,
  placeholder,
}: {
  query: string
  onChange: (value: string) => void
  placeholder: string
}) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        (event.target instanceof HTMLElement &&
          event.target.closest(
            "input, textarea, select, [contenteditable], dialog"
          ))
      )
        return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener("keydown", shortcut)
    return () => window.removeEventListener("keydown", shortcut)
  }, [])

  return (
    <div className="relative flex items-center gap-2 rounded-xl bg-background px-3 focus-within:ring-2 focus-within:ring-ring/40">
      <Search
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground"
      />
      <input
        ref={input}
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={query}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.nativeEvent.isComposing) {
            event.preventDefault()
            event.currentTarget.blur()
          }
        }}
        className="min-h-11 min-w-0 flex-1 bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {query ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Clear search"
          onClick={() => {
            onChange("")
            input.current?.focus()
          }}
        >
          <X />
        </Button>
      ) : (
        <kbd
          aria-hidden="true"
          className="hidden rounded border px-1.5 text-xs text-muted-foreground sm:inline"
        >
          /
        </kbd>
      )}
    </div>
  )
}

export function AssetImage({
  src,
  size,
  className,
}: {
  src: string
  size: number
  className?: string
}) {
  return (
    <img
      src={src}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      alt=""
      className={cn("object-contain", className)}
    />
  )
}
