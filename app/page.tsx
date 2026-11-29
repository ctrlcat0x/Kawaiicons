import Link from "next/link"
import {
  ArrowDown,
  BellRing,
  Box,
  Braces,
  Camera,
  CircleHelp,
  Command,
  Compass,
  Fingerprint,
  Folder,
  Grid3X3,
  Heart,
  Layers3,
  LockKeyhole,
  Mail,
  MousePointer2,
  Music2,
  Orbit,
  Package,
  ScanLine,
  Search,
  Shapes,
  Sparkles,
  WandSparkles,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { Brand, SiteHeader } from "@/components/site-header"
import { buttonVariants } from "@/components/ui/button"
import { PageReveals } from "@/components/page-reveals"
import { IconPlayground } from "@/components/landing-demos"
import { StackPreview } from "@/components/stack-preview"
import { MotionAccordion } from "@/components/motion-accordion"

const backdrop = [
  Shapes,
  Camera,
  Mail,
  Command,
  Orbit,
  Braces,
  Sparkles,
  Wifi,
  ScanLine,
  Zap,
  Fingerprint,
  Heart,
  Package,
  Music2,
  CircleHelp,
  MousePointer2,
  Box,
  Compass,
  Folder,
  Search,
  Layers3,
  LockKeyhole,
  Grid3X3,
  BellRing,
]

const features = [
  {
    icon: Shapes,
    title: "Interface icons",
    text: "Everyday symbols for navigation, actions, and the details in between.",
  },
  {
    icon: Layers3,
    title: "Multiple styles",
    text: "Switch between line, two-tone, and solid without changing the meaning.",
  },
  {
    icon: Orbit,
    title: "Brand marks",
    text: "Company logos and wordmarks, with theme variants where available.",
  },
]

const details = [
  {
    icon: Grid3X3,
    title: "A shared 24 × 24 grid",
    text: "Consistent proportions and spacing help icons sit together in the same interface.",
  },
  {
    icon: MousePointer2,
    title: "Motion on interaction",
    text: "Hover over an icon for a quick preview of its movement, or pause motion across the grid.",
  },
  {
    icon: WandSparkles,
    title: "An icon-generation skill",
    text: "A planned workflow for defining a style and checking new drawings against the rest of the set.",
    id: "skill",
  },
]

const questions = [
  {
    question: "What can I use today?",
    answer:
      "You can try the sample icons in three styles, replay their motion, and copy a sample SVG from Works in your stack.",
  },
  {
    question: "How is the catalog organized?",
    answer:
      "Interface drawings share one catalog with style and category filters. Brand logos and wordmarks have their own browser.",
  },
  {
    question: "How do I use an icon in my project?",
    answer:
      "Copy the sample SVG or pick a framework in Works in your stack. The sample uses currentColor, so it inherits the surrounding text color.",
  },
  {
    question: "Does the preview respect reduced motion?",
    answer:
      "Yes. When your system asks for reduced motion, the icon previews stay still. You can also pause motion from the preview controls.",
  },
]

function HeroIconBackdrop() {
  const columns = 30

  return (
    <div className="icon-field" aria-hidden="true" data-reveal={0}>
      {Array.from({ length: columns * 6 }, (_, index) => {
        const row = Math.floor(index / columns)
        const column = index % columns
        const Icon = backdrop[(column + row * 7) % backdrop.length]

        return <Icon key={index} size={18} strokeWidth={1.5} />
      })}
    </div>
  )
}

function FeatureCards({
  items,
  heading: Heading,
}: {
  items: { icon: LucideIcon; title: string; text: string; id?: string }[]
  heading: "h2" | "h3"
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map(({ icon: Icon, title, text, id }, index) => (
        <div
          key={title}
          id={id}
          data-reveal={index}
          className="scroll-mt-10 rounded-2xl bg-muted p-5 sm:p-6"
        >
          <Icon aria-hidden="true" size={22} strokeWidth={1.8} />
          <Heading className="mt-4 text-[15px] font-semibold tracking-tight">
            {title}
          </Heading>
          <p className="mt-1 max-w-[28ch] text-sm leading-relaxed text-muted-foreground">
            {text}
          </p>
        </div>
      ))}
    </div>
  )
}

function SectionHeading({
  title,
  children,
}: {
  title: string
  children: string
}) {
  return (
    <div className="mx-auto grid max-w-xl gap-3 text-center">
      <h2 className="section-title" data-reveal={0}>
        {title}
      </h2>
      <p className="leading-relaxed text-muted-foreground" data-reveal={1}>
        {children}
      </p>
    </div>
  )
}

export default function Page() {
  return (
    <PageReveals id="landing">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:p-3"
      >
        Skip to content
      </a>
      <SiteHeader />

      <main id="main">
        <section
          aria-labelledby="hero-heading"
          className="relative isolate overflow-hidden px-5 pt-27 pb-16 text-center sm:pt-36 sm:pb-23"
        >
          <HeroIconBackdrop />
          <h1
            id="hero-heading"
            data-reveal={1}
            className="relative text-[clamp(2.75rem,6.4vw,5rem)] leading-[0.99] font-semibold tracking-[-0.075em]"
          >
            <span className="inline-flex items-center gap-[0.18em]">
              Every icon
              <svg
                width="64"
                height="64"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
                className="hero-lock size-[0.83em] -rotate-8"
              >
                <path
                  d="M19 30v-8a13 13 0 0 1 25-5"
                  stroke="#d9540c"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
                <rect
                  x="10"
                  y="27"
                  width="44"
                  height="31"
                  rx="9"
                  fill="#ffcca9"
                />
                <path
                  d="M32 39v7"
                  stroke="#b8430a"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <br />
            knows its move.
          </h1>
          <p
            data-reveal={2}
            className="mx-auto mt-7 max-w-[31rem] text-[15px] leading-relaxed text-muted-foreground sm:mt-8 sm:text-base"
          >
            An icon library for interfaces, with multiple styles, a little
            motion, and a place for the brands you build with.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5 sm:mt-8">
            <Link
              href="/icons"
              data-reveal={3}
              className={buttonVariants({ size: "lg", className: "h-11 px-5" })}
            >
              Explore icons <ArrowDown data-icon="inline-end" />
            </Link>
            <Link
              href="/docs"
              data-reveal={4}
              className={buttonVariants({
                variant: "secondary",
                size: "lg",
                className: "h-11 px-5",
              })}
            >
              Read Docs
            </Link>
          </div>
        </section>

        <div className="site-width">
          <FeatureCards items={features} heading="h2" />

          <IconPlayground />

          <section id="usage" className="scroll-mt-10 py-19 sm:py-25">
            <SectionHeading title="Works in your stack">
              Preview the planned Kawaiicons packages for React, React Native,
              Vue, and Svelte.
            </SectionHeading>
            <StackPreview />
          </section>

          <section aria-labelledby="details-heading" className="pt-8 sm:pt-11">
            <h2
              id="details-heading"
              data-reveal={0}
              className="section-title mb-8 text-center"
            >
              Designed to work together
            </h2>
            <FeatureCards items={details} heading="h3" />
          </section>

          <section
            id="faq"
            className="mx-auto max-w-[640px] scroll-mt-10 py-19 sm:py-26"
          >
            <h2 data-reveal={0} className="section-title text-center">
              Frequently asked questions
            </h2>
            <MotionAccordion items={questions} className="mt-7" />
          </section>
        </div>
      </main>

      <footer>
        <div className="site-width grid gap-x-10 gap-y-8 py-10 sm:grid-cols-[2fr_1fr] sm:py-13">
          <div>
            <Brand />
            <p
              data-reveal={1}
              className="mt-3 max-w-[27ch] text-sm leading-relaxed text-muted-foreground"
            >
              Interface icons, brand marks, and a consistent way to draw more.
            </p>
          </div>
          <nav
            aria-label="Library"
            data-reveal={1}
            className="grid content-start justify-items-start gap-2 text-sm"
          >
            <p className="mb-1 font-semibold">Library</p>
            <a className="nav-link" href="#icons">
              Icon preview
            </a>
            <Link className="nav-link" href="/icons">
              Interface icons
            </Link>
            <Link className="nav-link" href="/logos">
              Brand logos
            </Link>
            <Link className="nav-link" href="/docs">
              Documentation
            </Link>
            <Link className="nav-link" href="/docs#agent-skill">
              Agent Skill
            </Link>
            <Link className="nav-link" href="/changelog">
              Changelog
            </Link>
          </nav>
        </div>
      </footer>
    </PageReveals>
  )
}
