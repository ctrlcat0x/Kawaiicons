import Link from "next/link"
import type { ReactNode } from "react"
import {
  ArrowRight,
  CircleMinus,
  Copy,
  Layers3,
  MousePointer2,
  Sparkles,
} from "lucide-react"

import { SampleGlyph } from "@/components/sample-glyph"
import { samples, styles, type Sample } from "@/lib/preview-icons"

export const entries = [
  {
    id: "v0.0.1",
    label: "v0.0.1",
    date: "2026-11-28",
    dateLabel: "28 Nov 2026",
    title:
      "Kawaiicons v0.0.1 brings 15 interface icons in Line, Two-tone, and Solid",
    summary:
      "The first preview includes a playground for switching styles and seeing icons in motion, plus a sample SVG you can copy into your project.",
  },
  {
    id: "landing-refinements",
    label: "Design update",
    title: "A quieter backdrop and a more responsive landing page",
    summary:
      "The hero, icon playground, usage examples, and FAQ were refined after the first landing-page pass.",
  },
  {
    id: "first-preview",
    label: "Project start",
    title: "The first Kawaiicons landing page",
    summary:
      "The first preview introduced the icon playground and established the direction for interface icons, company marks, and the generation skill.",
  },
] as const

export type Entry = (typeof entries)[number]

const drawingGroups = [
  {
    name: "Everyday",
    description:
      "Common actions and destinations, from opening a folder to returning home.",
    indexes: [0, 1, 2, 3, 11],
  },
  {
    name: "Objects",
    description:
      "Small, recognizable symbols for ideas, photos, shopping, and gifts.",
    indexes: [4, 5, 6, 7, 10],
  },
  {
    name: "Controls",
    description:
      "Visual cues for settings, media, voice input, keypads, and connection state.",
    indexes: [8, 9, 12, 13, 14],
  },
] as const

function IconSheet() {
  return (
    <figure
      data-reveal={3}
      aria-label="The fifteen preview icons shown in Line and Two-tone"
      className="mb-14 grid grid-cols-5 place-items-center gap-y-5 rounded-[18px] bg-muted px-5 py-8 sm:grid-cols-10 sm:gap-y-8 sm:px-8 sm:py-14"
    >
      {[...samples, ...samples].map((icon, index) => (
        <SampleGlyph
          key={index}
          icon={icon}
          style={index < samples.length ? "Line" : "Two-tone"}
          className="size-6 sm:size-8"
        />
      ))}
    </figure>
  )
}

function ChangeGroup({
  title,
  count,
  icon,
  children,
}: {
  title: string
  count: number
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <section>
      <h3
        data-reveal={0}
        className="mb-5 inline-flex items-center gap-2 rounded-full bg-muted py-1 pr-3.5 pl-1 text-sm font-medium"
      >
        <span
          aria-hidden="true"
          className="grid size-7 place-items-center rounded-full bg-background"
        >
          {icon}
        </span>
        {title}
        <span className="font-mono text-xs font-normal text-muted-foreground">
          {count}
        </span>
      </h3>
      {children}
    </section>
  )
}

function IconCard({ name, children }: { name: string; children: ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col items-center justify-center gap-3 rounded-[14px] bg-muted px-2 py-3.5 text-center sm:py-4">
      <div className="flex min-h-6 items-center justify-center gap-2 sm:gap-3">
        {children}
      </div>
      <span className="font-mono text-[10px] leading-snug break-words sm:text-[11px]">
        {name}
      </span>
    </li>
  )
}

function StylePair({ icon }: { icon: Sample }) {
  return (
    <IconCard name={icon.name}>
      <span className="sr-only">Line and Solid versions</span>
      <SampleGlyph icon={icon} style="Line" className="size-5 sm:size-6" />
      <ArrowRight aria-hidden="true" className="size-3 text-muted-foreground" />
      <SampleGlyph icon={icon} style="Solid" className="size-5 sm:size-6" />
    </IconCard>
  )
}

export function EntryBody({ entry }: { entry: Entry }) {
  switch (entry.id) {
    case "v0.0.1":
      return (
        <>
          <IconSheet />
          <div className="grid gap-13">
            <ChangeGroup
              title="New drawings"
              count={samples.length}
              icon={<Sparkles size={15} />}
            >
              <div className="grid gap-8">
                {drawingGroups.map(({ name, description, indexes }) => (
                  <div key={name} data-reveal={1}>
                    <p data-reveal={1} className="changelog-copy">
                      <strong>{name}.</strong> {description}
                    </p>
                    <ul
                      aria-label={`${name} drawings`}
                      className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5"
                    >
                      {indexes.map((index) => {
                        const icon = samples[index]
                        return (
                          <IconCard key={icon.name} name={icon.name}>
                            <SampleGlyph
                              icon={icon}
                              style="Line"
                              className="size-6"
                            />
                          </IconCard>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </ChangeGroup>
            <ChangeGroup
              title="Styles"
              count={styles.length}
              icon={<Layers3 size={15} />}
            >
              <p data-reveal={1} className="changelog-copy">
                <strong>Line to Solid.</strong> Compare how the same drawing
                reads in outline and filled form. The playground also has a
                Two-tone option.
              </p>
              <ul
                data-reveal={2}
                aria-label="Style comparisons"
                className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4"
              >
                {[samples[1], samples[3], samples[5]].map((icon) => (
                  <StylePair key={icon.name} icon={icon} />
                ))}
              </ul>
              <Link
                href="/#icons"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
              >
                Try the styles <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </ChangeGroup>
            <ChangeGroup
              title="Removed"
              count={2}
              icon={<CircleMinus size={15} />}
            >
              <p data-reveal={1} className="changelog-copy">
                Individual tile selection and the per-tile copy action were
                removed from the playground. You can still copy the sample SVG
                from{" "}
                <Link href="/#usage" className="underline underline-offset-4">
                  Works in your stack
                </Link>
                .
              </p>
              <ul
                data-reveal={2}
                aria-label="Removed playground controls"
                className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                <IconCard name="Tile selection">
                  <MousePointer2
                    aria-hidden="true"
                    className="size-6 text-muted-foreground"
                  />
                </IconCard>
                <IconCard name="Per-tile copy">
                  <Copy
                    aria-hidden="true"
                    className="size-6 text-muted-foreground"
                  />
                </IconCard>
              </ul>
            </ChangeGroup>
          </div>
        </>
      )
    case "landing-refinements":
      return (
        <ul
          data-reveal={3}
          className="changelog-copy grid list-disc gap-3 pl-5"
        >
          <li>
            The hero backdrop uses an upright icon grid with gradient masks that
            reveal a soft arc around the headline.
          </li>
          <li>
            Section entrances stagger on first view and follow the system’s
            reduced-motion preference.
          </li>
          <li>
            The FAQ uses an animated, keyboard-accessible accordion. The usage
            panel previews framework packages under the Kawaiicons name.
          </li>
        </ul>
      )
    case "first-preview":
      return (
        <ul
          data-reveal={3}
          className="changelog-copy grid list-disc gap-3 pl-5"
        >
          <li>
            Established the initial visual identity and built the responsive
            landing page.
          </li>
          <li>
            Added a playground for Line, Two-tone, and Solid drawings, with a
            pause control for icon motion.
          </li>
          <li>
            Set out the planned sources for interface icons and brand marks,
            plus the goal of a consistent icon-generation skill.
          </li>
        </ul>
      )
  }
}

export function EntryHeading({
  entry,
  latest = false,
  heading: Heading = "h2",
}: {
  entry: Entry
  latest?: boolean
  heading?: "h1" | "h2"
}) {
  return (
    <header>
      <div
        data-reveal={0}
        className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
      >
        <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
          {latest && (
            <span
              className="size-1.5 rounded-full bg-sky-700"
              aria-hidden="true"
            />
          )}
          {entry.label}
        </span>
        {"date" in entry && (
          <time
            dateTime={entry.date}
            className="text-[11px] tracking-[0.08em] uppercase"
          >
            {entry.dateLabel}
          </time>
        )}
        {latest && <span>{samples.length} drawings</span>}
      </div>
      <Heading
        data-reveal={1}
        className="text-[clamp(1.45rem,3vw,1.75rem)] leading-[1.25] font-semibold tracking-[-0.045em]"
      >
        {entry.title}
      </Heading>
      <p
        data-reveal={2}
        className="mt-3.5 mb-8 text-[15px] leading-[1.7] text-muted-foreground sm:text-base"
      >
        {entry.summary}
      </p>
    </header>
  )
}
