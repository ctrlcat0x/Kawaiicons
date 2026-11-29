"use client"

import { Check, ChevronRight, Copy, Download } from "lucide-react"
import { useState } from "react"

import { AssetImage } from "@/components/catalog-ui"
import { CatalogIconPreview } from "@/components/catalog-icon-preview"
import { CodeExample } from "@/components/code-block/code-example"
import { CopyControl } from "@/components/copy-control"
import { Button, buttonVariants } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { assetUrl, type CatalogIcon, type LayeredFinish } from "@/lib/catalog"

export const iconSizes = [16, 24, 32, 48]
export function iconTitle(icon: Pick<CatalogIcon, "name" | "alternate">) {
  const title = icon.name
    .replace(/-/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase())
  return icon.alternate ? `${title} (alternate drawing)` : title
}

function snippets(filename: string, size: number) {
  const html = `<img src="./${filename}" width="${size}" height="${size}" alt="" />`
  return [
    [
      "React",
      `export function Icon() {
  return (
    <img src="/icons/${filename}"
      width={${size}} height={${size}} alt="" />
  )
}`,
    ],
    ["Vue", `<template>\n  ${html}\n</template>`],
    ["HTML", html],
    [
      "JS",
      `const icon = new Image(${size}, ${size})\nicon.src = "./${filename}"\nicon.alt = ""\ndocument.body.append(icon)`,
    ],
  ] as const
}

const exampleFiles = {
  React: { title: "Icon.tsx", language: "tsx" },
  Vue: { title: "Icon.vue", language: "html" },
  HTML: { title: "index.html", language: "html" },
  JS: { title: "icon.js", language: "javascript" },
} as const

export function IconDetails({
  icon,
  style,
  color,
  finish,
  initialSize,
}: {
  icon: CatalogIcon
  style: string
  color: string
  finish?: LayeredFinish
  initialSize: number
}) {
  const [size, setSize] = useState(initialSize)
  const [feedback, setFeedback] = useState<{ href: string; text: string }>()
  const filename = `${icon.name}${icon.alternate ? "-alternate" : ""}.svg`
  const examples = snippets(filename, size)
  const image = assetUrl(
    "icons",
    `${style}/${icon.id}.svg`,
    color,
    undefined,
    finish
  )
  const href = assetUrl("icons", `${style}/${icon.id}.svg`, color, size, finish)
  const status = feedback?.href === href ? feedback.text : ""
  const title = iconTitle(icon)

  async function copy() {
    try {
      const response = await fetch(href)
      if (!response.ok) throw new Error("SVG unavailable")
      await navigator.clipboard.writeText(await response.text())
      setFeedback({ href, text: "SVG copied" })
    } catch {
      setFeedback({ href, text: "Could not copy SVG" })
    }
  }

  async function downloadPng() {
    try {
      const response = await fetch(href)
      if (!response.ok) throw new Error("SVG unavailable")
      const objectUrl = URL.createObjectURL(await response.blob())
      let blob: Blob | null
      try {
        const artwork = new Image()
        artwork.src = objectUrl
        await artwork.decode()
        const canvas = document.createElement("canvas")
        canvas.width = size
        canvas.height = size
        const context = canvas.getContext("2d")
        if (!context) throw new Error("Canvas unavailable")
        context.drawImage(artwork, 0, 0, size, size)
        blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png")
        )
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
      if (!blob) throw new Error("PNG unavailable")
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = filename.replace(/\.svg$/, ".png")
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setFeedback({ href, text: "PNG downloaded" })
    } catch {
      setFeedback({ href, text: "Could not export PNG" })
    }
  }

  return (
    <>
      <div className="grid min-h-36 grid-cols-[1fr_auto] items-center gap-4 bg-muted/65 px-5 py-4 sm:min-h-[505px] sm:grid-cols-1 sm:grid-rows-[1fr_auto] sm:justify-items-center sm:p-6">
        <CatalogIconPreview
          icon={icon}
          style={style}
          color={color}
          finish={finish}
          size={112}
          className="mx-auto size-17 sm:size-30"
        />
        <div
          role="group"
          aria-label="Export size"
          className="flex items-end justify-center gap-1.5 sm:gap-2"
        >
          {iconSizes.map((preset) => (
            <button
              key={preset}
              type="button"
              aria-label={`Use ${preset} pixels`}
              aria-pressed={preset === size}
              onClick={() => setSize(preset)}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-lg px-1.5 py-1 text-xs text-muted-foreground tabular-nums hover:bg-background focus-visible:outline-2 aria-pressed:bg-background aria-pressed:text-foreground"
            >
              <AssetImage
                src={image}
                size={preset}
                className="max-h-8 max-w-8 sm:max-h-none sm:max-w-none"
              />
              {preset}
            </button>
          ))}
        </div>
      </div>
      <div className="min-w-0 px-5 py-5 sm:px-7 sm:py-7">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <span>{icon.category}</span>
          <ChevronRight size={12} aria-hidden="true" />
          <span className="truncate">{icon.name}</span>
        </div>
        <div className="mt-1 mb-5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1">
            <h2
              id="icon-detail-title"
              className="text-2xl font-semibold tracking-tight"
            >
              {title}
            </h2>
            <CopyControl value={icon.name} label="Copy icon name" iconOnly />
          </div>
          {color && (
            <span className="flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs text-muted-foreground">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              {color.toUpperCase()}
            </span>
          )}
        </div>
        <Button
          type="button"
          size="lg"
          onClick={copy}
          aria-label={`Copy SVG for ${icon.name}`}
          className="h-10 w-full rounded-xl"
        >
          {status === "SVG copied" ? (
            <Check data-icon="inline-start" />
          ) : (
            <Copy data-icon="inline-start" />
          )}
          {status === "SVG copied" ? status : "Copy SVG"}
        </Button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <a
            href={href}
            download={filename}
            aria-label={`Download SVG for ${icon.name}`}
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "rounded-xl border-border! shadow-xs",
            })}
          >
            <Download data-icon="inline-start" /> SVG
          </a>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={downloadPng}
            aria-label={`Download PNG for ${icon.name}`}
            className="rounded-xl"
          >
            <Download data-icon="inline-start" /> PNG
          </Button>
        </div>
        <span
          role="status"
          className="mt-1 block min-h-5 text-xs text-muted-foreground"
        >
          {status}
        </span>
        <Tabs defaultValue="React" className="mt-2 min-w-0">
          <TabsList aria-label="Code examples">
            {examples.map(([framework]) => (
              <TabsTrigger key={framework} value={framework}>
                {framework}
              </TabsTrigger>
            ))}
          </TabsList>
          {examples.map(([framework, code]) => (
            <TabsContent key={framework} value={framework} className="min-w-0">
              <CodeExample
                {...exampleFiles[framework]}
                code={code}
                copyLabel={`Copy ${framework} example`}
                className="catalog-scroll min-h-36"
              />
            </TabsContent>
          ))}
        </Tabs>
        <p className="mt-2 text-xs text-muted-foreground">
          Use the downloaded SVG with these examples. Adjust the file path to
          match your project.
        </p>
      </div>
    </>
  )
}
