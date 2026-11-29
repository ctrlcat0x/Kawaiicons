import type { ReactNode } from "react"
import Link from "next/link"
import {
  Atom,
  BookOpen,
  Braces,
  CircleHelp,
  Code2,
  Copy,
  Gauge,
  GitPullRequest,
  Grid3X3,
  Layers3,
  LockKeyhole,
  Monitor,
  MousePointer2,
  Palette,
  Pencil,
  Scale,
  Smartphone,
  WandSparkles,
  type LucideIcon,
} from "lucide-react"

import { CodeExample } from "@/components/code-block/code-example"
import { SampleGlyph } from "@/components/sample-glyph"
import { samples, styles, svgMarkup } from "@/lib/preview-icons"

type Topic = {
  id: string
  title: string
  icon: LucideIcon
  color?: string
  content: ReactNode
}

function CodeBlock({
  label,
  code,
  copy = true,
}: {
  label: string
  code: string
  copy?: boolean
}) {
  const language = label.includes("SVG")
    ? "xml"
    : label.includes("install")
      ? "bash"
      : label.includes("HTML")
        ? "html"
        : "tsx"
  return (
    <CodeExample title={label} code={code} language={language} copy={copy} />
  )
}

export const docsGroups: { title: string; topics: Topic[] }[] = [
  {
    title: "Getting started",
    topics: [
      {
        id: "copy-an-icon",
        title: "Copy a single icon",
        icon: Copy,
        content: (
          <>
            <p>
              Use <Link href="/icons">Interface icons</Link> for actions,
              navigation, and statuses. The library combines the drawings in a
              single catalog. Keep your chosen style consistent across a screen.
            </p>
            <ol>
              <li>
                Choose a style, then search by name or meaning. Use the category
                rail if you are exploring.
              </li>
              <li>
                Set the color and preview size. Try the drawing beside real
                labels and controls.
              </li>
              <li>
                Open an icon to copy its SVG or download a file. The size
                control changes the browser preview. Set the rendered width and
                height in your app.
              </li>
            </ol>
            <h4>Try it with Bell</h4>
            <p>
              This line sample uses a 24 × 24 viewBox and{" "}
              <code>currentColor</code>. Once it is inline, it can inherit text
              color and change size without changing its paths.
            </p>
            <CodeBlock label="Bell SVG" code={svgMarkup(samples[1], "Line")} />
          </>
        ),
      },
      {
        id: "brand-logos",
        title: "Find a logo or wordmark",
        icon: Grid3X3,
        color: "text-sky-600",
        content: (
          <>
            <p>
              The <Link href="/logos">Brand logos</Link> browser includes
              categories and product links. Search by a company name, select a
              category, or save a logo with the heart button to revisit it on
              this device.
            </p>
            <h4>Choose the artwork for its placement</h4>
            <p>
              Use the symbol when space is tight. Switch to a wordmark when a
              recognizable name is more important. If an entry has light and
              dark files, preview it on the surface closest to your design
              before exporting.
            </p>
            <p>
              Use the copy or download action for the artwork currently shown on
              the card. The website link opens the product associated with that
              entry.
            </p>
          </>
        ),
      },
      {
        id: "react",
        title: "Install the React package",
        icon: Atom,
        color: "text-sky-600",
        content: (
          <>
            <p>
              The planned React package would expose components based on the
              same SVG artwork. You can use the copied SVG today. In JSX,
              convert attributes such as <code>stroke-width</code> to{" "}
              <code>strokeWidth</code>.
            </p>
            <CodeBlock
              label="Planned React install"
              code="npm install @kawaiicons/react"
              copy={false}
            />
            <CodeBlock
              label="Planned React usage"
              code={
                'import { Bell, Folder } from "@kawaiicons/react"\n\n<Bell size={20} />\n<Folder className="size-5" />'
              }
              copy={false}
            />
          </>
        ),
      },
      {
        id: "shadcn",
        title: "Use with shadcn/ui",
        icon: Code2,
        content: (
          <>
            <p>
              Use a copied SVG inside an existing button, menu item, or other
              shadcn component. Set <code>aria-hidden</code> on decorative icons
              and give icon-only buttons an accessible name.
            </p>
            <CodeBlock
              label="shadcn Button example"
              code={
                '<Button variant="ghost">\n  <Bell aria-hidden="true" data-icon="inline-start" />\n  Notifications\n</Button>'
              }
            />
            <p>
              This example assumes <code>Bell</code> is your local component
              wrapping the SVG. The Kawaiicons registry is planned.
            </p>
          </>
        ),
      },
      {
        id: "react-native",
        title: "Use in React Native",
        icon: Smartphone,
        color: "text-sky-600",
        content: (
          <>
            <p>
              For an app using <code>react-native-svg</code>, translate the SVG
              elements into <code>Svg</code> and <code>Path</code> components.
              Pass the drawing’s size and color through props.
            </p>
            <CodeBlock
              label="Planned React Native install"
              code="npm install @kawaiicons/react-native react-native-svg"
              copy={false}
            />
          </>
        ),
      },
      {
        id: "vue-svelte",
        title: "Vue, Svelte, and other frameworks",
        icon: Braces,
        color: "text-emerald-700",
        content: (
          <p>
            Paste the SVG into a Vue template or Svelte component. Keep the
            original viewBox and let your component set the rendered width,
            height, and color. Dedicated Kawaiicons packages are planned for
            both frameworks.
          </p>
        ),
      },
      {
        id: "static-svg",
        title: "Static SVG and plain JavaScript",
        icon: BookOpen,
        content: (
          <>
            <p>
              Inline the SVG when it should inherit text color. Save it as{" "}
              <code>bell.svg</code> and use an image element when you want an
              external file. An external SVG uses the colors defined in the
              file.
            </p>
            <CodeBlock
              label="HTML image example"
              code={
                '<img src="/icons/bell.svg" width="24" height="24" alt="" />'
              }
            />
          </>
        ),
      },
    ],
  },
  {
    title: "Frameworks",
    topics: [
      {
        id: "nextjs-nuxt",
        title: "Next.js and Nuxt",
        icon: Monitor,
        content: (
          <p>
            Keep static icons in local components or a public assets directory.
            Rendering a plain SVG does not require a client component. Put any
            playback controls in the interactive part of the page.
          </p>
        ),
      },
      {
        id: "tailwind",
        title: "Tailwind CSS",
        icon: Palette,
        color: "text-sky-600",
        content: (
          <>
            <p>
              Set size with a utility such as <code>size-5</code> and color with
              a text utility. For dark mode, let the icon inherit the text token
              used by the component.
            </p>
            <CodeBlock
              label="Tailwind example"
              code={
                '<Bell className="size-5 text-muted-foreground" aria-hidden="true" />'
              }
            />
          </>
        ),
      },
    ],
  },
  {
    title: "Guides",
    topics: [
      {
        id: "customization",
        title: "Size, stroke width, and color",
        icon: Pencil,
        content: (
          <p>
            Scale the SVG with its width and height or with CSS. For line icons,
            adjust <code>stroke-width</code> if you need a different weight.
            Check the result at 16, 20, and 24 px, where small gaps and details
            can read differently.
          </p>
        ),
      },
      {
        id: "performance",
        title: "Performance and build output",
        icon: Gauge,
        color: "text-violet-700",
        content: (
          <>
            <h4>How icons load and run</h4>
            <ul>
              <li>
                <strong>Static icons.</strong> Inline a few icons or serve
                reusable files from your assets directory.
              </li>
              <li>
                <strong>Large grids.</strong> Render the visible rows first when
                a catalog grows large.
              </li>
              <li>
                <strong>Motion.</strong> Reserve playback for icons that respond
                to an interaction.
              </li>
            </ul>
            <h4>Bundle at build time</h4>
            <p>
              Keep commonly used drawings as local files or components.
              Kawaiicons package size and deep-import paths will be documented
              with the packages.
            </p>
          </>
        ),
      },
      {
        id: "accessibility",
        title: "Accessibility",
        icon: CircleHelp,
        content: (
          <>
            <h4>Decorative drawings</h4>
            <p>
              Use <code>{'aria-hidden="true"'}</code> for an inline SVG that
              repeats a visible label. If the SVG is an external image, give it
              an empty <code>alt</code> attribute when the surrounding text
              already supplies the meaning.
            </p>
            <h4>Action and status icons</h4>
            <p>
              Put the accessible name on an icon-only button, using the action
              as the label. For a standalone meaningful image, give it a short
              text alternative. Keep keyboard focus visible, and provide a still
              version when users request reduced motion.
            </p>
            <CodeBlock
              label="Accessible button example"
              code={
                '<button type="button" aria-label="Open notifications">\n  <Bell aria-hidden="true" />\n</button>'
              }
            />
          </>
        ),
      },
      {
        id: "motion",
        title: "Play an icon from a button",
        icon: MousePointer2,
        content: (
          <p>
            Put playback behind a native button so click, Enter, and Space
            activate the same action. Use the{" "}
            <Link href="/#icons">icon playground</Link> to preview hover motion.
            Copied SVGs are static.
          </p>
        ),
      },
      {
        id: "design-tools",
        title: "Use in design tools",
        icon: Grid3X3,
        content: (
          <p>
            Copy an SVG into a tool that supports vector import. Keep its
            original bounds and compare your result with the surrounding icons
            at their intended display size.
          </p>
        ),
      },
      {
        id: "styles",
        title: "Switch icon styles",
        icon: Layers3,
        content: (
          <>
            <p>
              Choose a treatment based on how much emphasis the icon needs.
              Compare the same drawing at the target size before committing to a
              style for the full screen.
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {styles.map((style, index) => (
                <div key={style} className="rounded-2xl bg-muted p-4">
                  <SampleGlyph
                    icon={samples[1]}
                    style={style}
                    className="size-7 text-foreground"
                  />
                  <p className="mt-2 font-semibold text-foreground">{style}</p>
                  <p className="mt-1 text-sm leading-relaxed">
                    {
                      [
                        "An outline for compact controls.",
                        "An outline with a quieter fill.",
                        "A stronger silhouette for emphasis.",
                      ][index]
                    }
                  </p>
                </div>
              ))}
            </div>
            <p>
              An icon appears when the selected style is available. Open More
              styles for filled variants and sharp corners.
            </p>
          </>
        ),
      },
    ],
  },
  {
    title: "Compare",
    topics: [
      {
        id: "compare",
        title: "Compare icon libraries",
        icon: Scale,
        content: (
          <p>
            If you’re coming from Lucide, Heroicons, Phosphor, Tabler Icons,
            Hugeicons, Material Symbols, or Font Awesome, compare the symbols
            you actually use side by side. Check the metaphor, amount of detail,
            stroke or fill, and alignment before replacing an icon. Try
            candidates from the catalog alongside your existing icons.
          </p>
        ),
      },
    ],
  },
  {
    title: "Contribute",
    topics: [
      {
        id: "design-language",
        title: "Design language",
        icon: Grid3X3,
        content: (
          <p>
            Start with a common grid and define the stroke, corners, spacing,
            and amount of detail for the set. Use the same shapes for repeated
            parts and compare a new drawing with its closest neighbors.
          </p>
        ),
      },
      {
        id: "contributing",
        title: "Contributing",
        icon: GitPullRequest,
        content: (
          <p>
            When proposing an icon, include its use case, intended style, a 24 ×
            24 SVG, and small-size previews. Note any source artwork and its
            attribution. See the <Link href="/changelog">changelog</Link> for
            the current scope.
          </p>
        ),
      },
      {
        id: "agent-skill",
        title: "Agent Skill",
        icon: WandSparkles,
        color: "text-violet-700",
        content: (
          <>
            <p>
              The planned Agent Skill will turn a reference style into drawing
              rules an agent can reuse, including keylines, stroke weight,
              corner treatment, and small-size checks.
            </p>
            <p>
              When asking an agent for an icon today, share a few examples from
              the target set and ask it to render the new drawing beside them at
              the sizes you use.
            </p>
          </>
        ),
      },
    ],
  },
  {
    title: "Reference",
    topics: [
      {
        id: "faq",
        title: "FAQ",
        icon: CircleHelp,
        content: (
          <>
            <h4>Can I use the preview without a package?</h4>
            <p>
              Yes. <a href="#copy-an-icon">Copy the sample SVG</a> and paste it
              into your project. Framework installs shown in the preview are
              planned examples.
            </p>
            <h4>Where can I follow updates?</h4>
            <p>
              New drawings and project updates go in the{" "}
              <Link href="/changelog">changelog</Link>.
            </p>
          </>
        ),
      },
      {
        id: "privacy",
        title: "Privacy",
        icon: LockKeyhole,
        content: (
          <p>
            The copy buttons write the selected SVG or example to your clipboard
            after you click. Saved logos are stored in this browser. The site
            serves the Allo font from its own assets.
          </p>
        ),
      },
      {
        id: "license",
        title: "Artwork usage",
        icon: BookOpen,
        content: (
          <>
            <p>
              A brand mark can have usage rules of its own. Check the brand’s
              guidance before using it publicly.
            </p>
          </>
        ),
      },
    ],
  },
]
