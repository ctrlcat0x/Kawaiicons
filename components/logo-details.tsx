"use client"

import { Bookmark, Download, ExternalLink } from "lucide-react"
import { useEffect, useState } from "react"

import { AssetImage } from "@/components/catalog-ui"
import { CodeExample } from "@/components/code-block/code-example"
import { Button, buttonVariants } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  logoArtwork,
  logoWebsite,
  type CatalogLogo,
  type LogoLook,
} from "@/lib/catalog"
import {
  fetchLogoSvg,
  formatLogoSvg,
  logoComponentName,
  logoFormats,
} from "@/lib/logo-export"
import { cn } from "@/lib/utils"

export function LogoDetails({
  logo,
  initialLook,
  bookmarked,
  onBookmark,
}: {
  logo: CatalogLogo
  initialLook: LogoLook
  bookmarked: boolean
  onBookmark: () => void
}) {
  const [look, setLook] = useState(initialLook)
  const [format, setFormat] = useState<(typeof logoFormats)[number]>(
    logoFormats[0]
  )
  const [result, setResult] = useState<{ href: string; svg: string | null }>()
  const { artwork, file, href } = logoArtwork(logo, look)
  const website = logoWebsite(logo.url)
  const guidelines = logoWebsite(logo.brandUrl)
  const svg = result?.href === href ? result.svg : undefined

  useEffect(() => {
    const controller = new AbortController()
    fetchLogoSvg(href, controller.signal).then(
      (svg) => {
        if (!controller.signal.aborted) setResult({ href, svg })
      },
      () => {
        if (!controller.signal.aborted) setResult({ href, svg: null })
      }
    )
    return () => controller.abort()
  }, [href])

  const code = (() => {
    if (svg == null) return svg
    try {
      return formatLogoSvg(svg, file, format.key)
    } catch {
      return null
    }
  })()
  const exampleFile =
    format.key === "svg"
      ? file
      : `${logoComponentName(file)}.${format.extension}`

  return (
    <>
      <div className="flex min-h-38 flex-col items-center justify-center gap-4 bg-muted/65 px-6 pt-7 pb-5 sm:min-h-104 sm:justify-between sm:px-5 sm:pt-10 sm:pb-6">
        <div className="flex w-full flex-1 items-center justify-center">
          <div
            className={cn(
              "grid min-h-20 w-full max-w-64 place-items-center rounded-2xl p-3 sm:min-h-36",
              artwork.dark && (look.dark ? "bg-neutral-900" : "bg-white")
            )}
          >
            <AssetImage
              key={file}
              src={href}
              size={look.wordmark ? 200 : 100}
              className={
                look.wordmark ? "max-h-20 w-full" : "size-17 sm:size-25"
              }
            />
          </div>
        </div>
        {(logo.wordmark || artwork.dark) && (
          <div className="flex w-full flex-wrap items-center justify-center gap-2">
            {logo.wordmark && (
              <ToggleGroup
                aria-label="Logo artwork"
                value={[look.wordmark ? "wordmark" : "mark"]}
                onValueChange={([value]) => {
                  if (value)
                    setLook({ wordmark: value === "wordmark", dark: false })
                }}
                spacing={0}
                className="rounded-lg bg-background/75 p-0.5"
              >
                <ToggleGroupItem
                  value="mark"
                  className="h-6 rounded-md! text-xs"
                >
                  Mark
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="wordmark"
                  className="h-6 rounded-md! text-xs"
                >
                  Wordmark
                </ToggleGroupItem>
              </ToggleGroup>
            )}
            {artwork.dark && (
              <ToggleGroup
                aria-label="Logo appearance"
                value={[look.dark ? "dark" : "light"]}
                onValueChange={([value]) => {
                  if (value) setLook({ ...look, dark: value === "dark" })
                }}
                spacing={0}
                className="rounded-lg bg-background/75 p-0.5"
              >
                <ToggleGroupItem
                  value="light"
                  className="h-6 rounded-md! text-xs"
                >
                  Light
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="dark"
                  className="h-6 rounded-md! text-xs"
                >
                  Dark
                </ToggleGroupItem>
              </ToggleGroup>
            )}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-4 px-5 py-5 sm:px-7 sm:py-7">
        <header className="pr-7">
          <p className="text-xs text-muted-foreground">
            {logo.categories.join(" · ")}
          </p>
          <h2
            id="logo-detail-title"
            className="mt-1 text-2xl font-semibold tracking-tight"
          >
            {logo.title}
          </h2>
          {logo.subTitle && (
            <p className="mt-1 text-sm text-muted-foreground">
              {logo.subTitle}
            </p>
          )}
        </header>
        <div className="flex flex-wrap gap-2">
          <a
            href={href}
            download={file}
            className={buttonVariants({ size: "lg" })}
          >
            <Download data-icon="inline-start" /> Download SVG
          </a>
          <Button
            type="button"
            size="lg"
            variant="outline"
            aria-pressed={bookmarked}
            onClick={onBookmark}
          >
            <Bookmark
              data-icon="inline-start"
              fill={bookmarked ? "currentColor" : "none"}
            />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
        </div>
        <Tabs
          className="min-h-66"
          value={format.key}
          onValueChange={(value) => {
            const next = logoFormats.find(({ key }) => key === value)
            if (next) setFormat(next)
          }}
        >
          <TabsList aria-label="Logo formats">
            {logoFormats.map(({ key, label }) => (
              <TabsTrigger key={key} value={key}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent key={format.key} value={format.key} className="min-w-0">
            {typeof code === "string" ? (
              <CodeExample
                title={exampleFile}
                code={code}
                className="catalog-scroll h-41"
                language={format.language}
                copyLabel={`Copy ${format.label} for ${logo.title}`}
              />
            ) : (
              <p
                role="status"
                className="grid h-50 place-items-center rounded-xl border bg-muted/45 p-3 text-sm text-muted-foreground"
              >
                {code === null
                  ? "This preview is unavailable. You can still download the SVG."
                  : "Loading artwork…"}
              </p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {format.key === "svg"
                ? "Use the SVG as an image file or paste the markup into your HTML."
                : `Save this as ${exampleFile} and import it into your ${format.key === "svelte" ? "Svelte 5" : "React"} project.`}
            </p>
          </TabsContent>
        </Tabs>
        {(website || guidelines) && (
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {website && (
              <a
                href={website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
              >
                Official website <ExternalLink className="size-3.5" />
              </a>
            )}
            {guidelines && (
              <a
                href={guidelines}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
              >
                Brand guidelines <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </>
  )
}
