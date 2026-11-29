"use client"

import * as React from "react"
import { motion } from "motion/react"

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

export interface MotionAccordionItem {
  question: React.ReactNode
  answer: React.ReactNode
}

export interface MotionAccordionProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  items: MotionAccordionItem[]
  gap?: number
}

function MotionAccordionRow({
  item,
  isOpen,
  onToggle,
  triggerId,
  panelId,
  revealOrder,
}: {
  item: MotionAccordionItem
  isOpen: boolean
  onToggle: () => void
  triggerId: string
  panelId: string
  revealOrder: number
}) {
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [contentHeight, setContentHeight] = React.useState(0)
  const reduceMotion = usePrefersReducedMotion()

  React.useLayoutEffect(() => {
    const content = contentRef.current
    if (!content) return

    const updateHeight = () => setContentHeight(content.scrollHeight)
    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  const transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 320, damping: 30, mass: 0.85 }

  return (
    <motion.div
      data-reveal={revealOrder}
      layout={!reduceMotion}
      initial={false}
      animate={{ scale: reduceMotion || isOpen ? 1 : 0.985 }}
      transition={transition}
      className="overflow-hidden rounded-[1.65rem] border border-border/70 bg-card text-card-foreground shadow-xs"
      style={{ originX: 0.5, originY: 0 }}
    >
      <h3>
        <button
          id={triggerId}
          type="button"
          aria-controls={panelId}
          aria-expanded={isOpen}
          onClick={onToggle}
          className="flex min-h-17 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors outline-none select-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none sm:px-7"
        >
          <span className="text-[clamp(1rem,1.6vw,1.15rem)] leading-snug font-medium tracking-tight">
            {item.question}
          </span>
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ rotate: isOpen ? 180 : 0, scale: isOpen ? 1.05 : 1 }}
            transition={transition}
            className="relative inline-flex size-7 shrink-0 items-center justify-center"
          >
            <span className="absolute h-px w-3.5 rounded-full bg-current" />
            <motion.span
              className="absolute h-3.5 w-px rounded-full bg-current"
              animate={{ scaleY: isOpen ? 0 : 1 }}
              transition={transition}
            />
          </motion.span>
        </button>
      </h3>
      <motion.div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        initial={false}
        animate={{
          height: isOpen ? contentHeight : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={transition}
        className="overflow-hidden"
      >
        <motion.div
          ref={contentRef}
          initial={false}
          animate={{ y: isOpen || reduceMotion ? 0 : -8 }}
          transition={transition}
          className="px-5 pb-6 text-sm leading-relaxed text-muted-foreground sm:px-7 sm:text-base"
        >
          {item.answer}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function MotionAccordion({
  items,
  gap = 10,
  className,
  ...props
}: MotionAccordionProps) {
  const baseId = React.useId()
  const [openIndex, setOpenIndex] = React.useState<number | null>(null)

  return (
    <div className={cn("w-full", className)} {...props}>
      <div
        data-slot="motion-accordion"
        className="flex flex-col"
        style={{ gap }}
      >
        {items.map((item, index) => (
          <MotionAccordionRow
            key={index}
            revealOrder={index + 1}
            item={item}
            isOpen={openIndex === index}
            onToggle={() =>
              setOpenIndex((current) => (current === index ? null : index))
            }
            triggerId={`${baseId}-trigger-${index}`}
            panelId={`${baseId}-panel-${index}`}
          />
        ))}
      </div>
    </div>
  )
}
