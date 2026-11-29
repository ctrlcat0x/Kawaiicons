"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ChevronRight, Pause, Play } from "lucide-react"
import { motion, useAnimationControls } from "motion/react"

import { SampleGlyph } from "@/components/sample-glyph"
import { Button, buttonVariants } from "@/components/ui/button"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  samples,
  styles,
  type IconStyle,
  type Sample,
} from "@/lib/preview-icons"

const iconMovements: Partial<
  Record<Sample["name"], { rotate?: number[]; scale?: number[] }>
> = {
  Bell: { rotate: [0, 18, -13, 8, 0] },
  Settings: { rotate: [0, 45, 0] },
  "Light bulb": { scale: [1, 1.16, 1] },
  "Wi-Fi": { scale: [1, 1.16, 1] },
}

function IconTile({
  icon,
  style,
  motionOff,
  revealOrder,
}: {
  icon: Sample
  style: IconStyle
  motionOff: boolean
  revealOrder: number
}) {
  const animation = useAnimationControls()

  useEffect(() => {
    if (motionOff) {
      animation.stop()
      animation.set({ rotate: 0, scale: 1, y: 0 })
    }
  }, [animation, motionOff])

  function play() {
    if (motionOff) return
    const keyframes = iconMovements[icon.name] ?? { y: [0, -4, 0] }

    void animation.start({
      ...keyframes,
      transition: { duration: 0.38, ease: "easeOut" },
    })
  }

  return (
    <motion.li
      data-reveal={revealOrder}
      className="flex aspect-square min-w-0 items-center justify-center rounded-[12px] bg-muted/65 text-preview transition-colors duration-150 hover:bg-muted motion-reduce:transition-none sm:rounded-2xl"
      onHoverStart={play}
    >
      <span className="sr-only">{icon.name}</span>
      <motion.span aria-hidden="true" animate={animation} initial={false}>
        <motion.span
          key={style}
          className="block"
          initial={motionOff ? false : { opacity: 0.45, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: motionOff ? 0 : 0.22, ease: "easeOut" }}
        >
          <SampleGlyph icon={icon} style={style} />
        </motion.span>
      </motion.span>
    </motion.li>
  )
}

export function IconPlayground() {
  const [style, setStyle] = useState<IconStyle>("Two-tone")
  const [paused, setPaused] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const off = paused || reducedMotion
  const MotionIcon = off ? Play : Pause

  return (
    <section
      id="icons"
      aria-labelledby="preview-heading"
      className="grid scroll-mt-8 items-center gap-8 pt-19 lg:grid-cols-[0.85fr_1.15fr] lg:gap-18 lg:pt-26"
    >
      <div>
        <h2 id="preview-heading" data-reveal={0} className="section-title">
          Try on a different style
        </h2>
        <p
          data-reveal={1}
          className="mt-3 max-w-[35ch] leading-relaxed text-muted-foreground"
        >
          See the same icons in Line, Two-tone, or Solid. Hover over an icon to
          see it move.
        </p>
        <div data-reveal={2} className="mt-6 flex flex-wrap items-center gap-2">
          <ToggleGroup
            value={[style]}
            onValueChange={(value) => {
              const next = styles.find((option) => option === value[0])
              if (next) setStyle(next)
            }}
            aria-label="Icon style"
            spacing={1}
            className="rounded-xl border bg-muted p-0.5"
          >
            {styles.map((option) => (
              <ToggleGroupItem
                key={option}
                value={option}
                size="lg"
                className="h-8 rounded-[9px] px-3 text-muted-foreground transition-colors hover:bg-background/65 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs motion-reduce:transition-none"
              >
                {option}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button
            aria-label={
              reducedMotion
                ? "Motion disabled by system preference"
                : paused
                  ? "Resume preview motion"
                  : "Pause preview motion"
            }
            aria-pressed={Boolean(off)}
            disabled={Boolean(reducedMotion)}
            title={
              reducedMotion
                ? "Motion disabled by system preference"
                : paused
                  ? "Resume motion"
                  : "Pause motion"
            }
            size="icon-lg"
            variant="ghost"
            onClick={() => setPaused((value) => !value)}
          >
            <MotionIcon />
          </Button>
        </div>
        <div data-reveal={3} className="mt-5 flex flex-wrap items-center gap-2">
          <Link
            href="/icons"
            className={buttonVariants({
              size: "lg",
              className: "h-10 rounded-xl px-4",
            })}
          >
            Browse icons <ChevronRight data-icon="inline-end" />
          </Link>
          <Link
            href="/docs"
            className={buttonVariants({
              variant: "ghost",
              size: "lg",
              className: "h-10 rounded-xl px-4",
            })}
          >
            Read Docs
          </Link>
        </div>
      </div>
      <ul
        id="icon-grid"
        aria-label="Icon samples"
        tabIndex={-1}
        className="grid scroll-mt-8 grid-cols-5 gap-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-preview sm:gap-2.5"
      >
        {samples.map((icon, index) => (
          <IconTile
            key={icon.name}
            icon={icon}
            style={style}
            motionOff={off}
            revealOrder={index % 5}
          />
        ))}
      </ul>
    </section>
  )
}
