"use client"

import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

export function CatalogDialog({
  kind,
  itemKey,
  name,
  previous,
  next,
  onDismiss,
  children,
}: {
  kind: "icon" | "logo"
  itemKey: string
  name: string
  previous?: () => void
  next?: () => void
  onDismiss: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const reduced = usePrefersReducedMotion()
  const blurTransition = {
    initial: reduced ? (false as const) : { opacity: 0, filter: "blur(5px)" },
    animate: {
      opacity: 1,
      filter: "blur(0px)",
      transition: { duration: reduced ? 0 : 0.2 },
    },
    exit: {
      opacity: 0,
      filter: "blur(5px)",
      transition: { duration: reduced ? 0 : 0.1 },
    },
  }

  useEffect(() => {
    const dialog = ref.current
    const trigger = document.activeElement
    if (!dialog) return
    dialog.showModal()
    return () => {
      dialog.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true })
      } else {
        document
          .querySelector<HTMLElement>(`[aria-label="Scrollable ${kind} grid"]`)
          ?.focus({ preventScroll: true })
      }
    }
  }, [kind])

  return (
    <dialog
      ref={ref}
      aria-label={name}
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
      onClick={(event) => {
        if (event.currentTarget === event.target) onDismiss()
      }}
      onKeyDown={(event) => {
        if (
          event.defaultPrevented ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        )
          return
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
        const target = event.target
        if (
          target instanceof Element &&
          target.closest(
            'input, textarea, select, [contenteditable], [role="tablist"], [role="toolbar"], [role="slider"], [role="listbox"], [data-slot="toggle-group"], [data-code-scroll]'
          )
        )
          return
        const move = event.key === "ArrowLeft" ? previous : next
        if (!move) return
        event.preventDefault()
        if (
          target instanceof Element &&
          target.closest("[data-dialog-content]")
        )
          close.current?.focus({ preventScroll: true })
        move()
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none items-center justify-center overflow-hidden bg-transparent p-3 pb-18 text-foreground backdrop:bg-transparent open:flex sm:p-5 sm:pb-22"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black/35"
        initial={{ opacity: reduced ? 1 : 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.19 }}
      />
      <motion.div
        data-icon-panel={kind === "icon" || undefined}
        data-logo-panel={kind === "logo" || undefined}
        initial={
          reduced
            ? false
            : { opacity: 0, y: 12, scale: 0.98, filter: "blur(4px)" }
        }
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        exit={
          reduced
            ? undefined
            : { opacity: 0, y: 7, scale: 0.985, filter: "blur(3px)" }
        }
        transition={{ duration: reduced ? 0 : 0.21, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "relative flex max-h-full w-full flex-col overflow-hidden rounded-[21px] border bg-background shadow-xl",
          kind === "logo"
            ? "h-[min(35rem,100%)] max-w-[860px]"
            : "max-w-[770px]"
        )}
      >
        <Button
          autoFocus
          ref={close}
          type="button"
          onClick={onDismiss}
          variant="ghost"
          size="icon-sm"
          aria-label={`Close ${kind} details`}
          className="absolute top-2 right-2 z-1 bg-background/85 sm:top-3 sm:right-3"
        >
          <X />
        </Button>
        <div className="catalog-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={itemKey}
              data-dialog-content
              {...blurTransition}
              className="grid min-h-full sm:grid-cols-[minmax(215px,0.36fr)_minmax(0,0.64fr)]"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
      <motion.nav
        aria-label="Browse items"
        className="absolute inset-x-0 bottom-3 mx-auto grid w-fit max-w-[calc(100%-1.5rem)] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1.5 sm:bottom-5 sm:gap-2"
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.18 }}
      >
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-10 rounded-full bg-background shadow-md aria-disabled:opacity-50 sm:size-11"
          aria-label={`Previous ${kind}`}
          aria-disabled={!previous}
          onClick={previous}
        >
          <ChevronLeft />
        </Button>
        <div
          className="grid h-10 w-45 max-w-full min-w-0 place-items-center overflow-hidden rounded-xl border bg-background px-3 text-sm font-medium shadow-md sm:h-11 sm:w-58"
          aria-live="polite"
          aria-atomic="true"
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={itemKey}
              {...blurTransition}
              className="w-full truncate text-center"
              title={name}
            >
              {name}
            </motion.span>
          </AnimatePresence>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-10 rounded-full bg-background shadow-md aria-disabled:opacity-50 sm:size-11"
          aria-label={`Next ${kind}`}
          aria-disabled={!next}
          onClick={next}
        >
          <ChevronRight />
        </Button>
      </motion.nav>
    </dialog>
  )
}
