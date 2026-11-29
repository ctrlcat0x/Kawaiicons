"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "motion/react"

import { useActiveSection } from "@/hooks/use-active-section"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

export type ReleaseIndexItem = {
  id: string
  label: string
  title: string
  date?: string
  dateLabel?: string
}

const tickWidths = [26, 19, 12]
const tickRowHeight = 20
const labelTransition = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const }

export function ReleaseIndex({ items }: { items: ReleaseIndexItem[] }) {
  const ids = useMemo(() => items.map(({ id }) => id), [items])
  const active = useActiveSection(ids)
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const preview = hovered ?? focused ?? active
  const previewItem = items[preview]
  const reducedMotion = usePrefersReducedMotion()

  return (
    <nav aria-label="On this page" className="relative">
      <p
        aria-hidden="true"
        className="mb-3 text-[11px] font-medium tracking-[0.035em] text-muted-foreground uppercase lg:absolute lg:bottom-full lg:mb-2"
      >
        On this page
      </p>
      <ol
        className="flex flex-wrap gap-2 lg:w-10 lg:flex-col lg:gap-0"
        onPointerLeave={() => setHovered(null)}
      >
        {items.map((item, index) => (
          <li key={item.id} className="relative">
            <a
              href={`#${item.id}`}
              aria-current={active === index ? "location" : undefined}
              aria-label={`${item.label}, ${item.title}`}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHovered(index)
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) {
                  setHovered(null)
                  setFocused(index)
                }
              }}
              onBlur={() => setFocused(null)}
              className="group flex min-h-9 items-center rounded-[10px] bg-muted px-3 text-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-[current=location]:bg-primary aria-[current=location]:text-primary-foreground lg:h-5 lg:min-h-0 lg:w-10 lg:rounded-sm lg:bg-transparent lg:px-0 lg:hover:bg-transparent lg:aria-[current=location]:bg-transparent lg:aria-[current=location]:text-foreground"
            >
              <span className="lg:hidden">{item.label}</span>
              <span
                aria-hidden="true"
                className="hidden h-0.5 rounded-full bg-foreground/22 transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-foreground/55 group-aria-[current=location]:bg-foreground motion-reduce:transition-none lg:block"
                style={{ width: tickWidths[Math.abs(preview - index)] ?? 6 }}
              />
            </a>
          </li>
        ))}
      </ol>
      {previewItem && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-10 hidden w-45 text-[13px] leading-[1.4] lg:block"
          initial={false}
          animate={{ y: preview * tickRowHeight }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 430, damping: 34, mass: 0.65 }
          }
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={previewItem.id}
              data-release-preview={previewItem.id}
              className="absolute inset-x-0 top-0"
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, filter: "blur(5px)", y: 3 }
              }
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, filter: "blur(4px)", y: -2 }
              }
              transition={reducedMotion ? { duration: 0 } : labelTransition}
            >
              <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-mono text-xs font-medium">
                  {previewItem.label}
                </span>
                {previewItem.date && (
                  <time
                    dateTime={previewItem.date}
                    className="text-[10px] tracking-[0.07em] text-muted-foreground uppercase"
                  >
                    {previewItem.dateLabel}
                  </time>
                )}
              </div>
              <p>{previewItem.title}</p>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </nav>
  )
}
