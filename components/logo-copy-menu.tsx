"use client"

import { Menu } from "@base-ui/react/menu"
import { Atom, Braces, Check, CodeXml, Copy } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { fetchLogoSvg, formatLogoSvg, logoFormats } from "@/lib/logo-export"

const formatIcons = { svg: CodeXml, react: Atom, svelte: Braces }

export function LogoCopyMenu({
  name,
  file,
  href,
}: {
  name: string
  file: string
  href: string
}) {
  const [feedback, setFeedback] = useState<{
    href: string
    ok: boolean
    message: string
  }>()
  const result = feedback?.href === href ? feedback : undefined

  async function copy(format: (typeof logoFormats)[number]) {
    try {
      const text = () =>
        fetchLogoSvg(href).then((svg) => formatLogoSvg(svg, file, format.key))
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/plain": text().then(
              (value) => new Blob([value], { type: "text/plain" })
            ),
          }),
        ])
      } else {
        await navigator.clipboard.writeText(await text())
      }
      setFeedback({ href, ok: true, message: `Copied ${format.label}` })
    } catch {
      setFeedback({
        href,
        ok: false,
        message: `Could not copy ${format.label}`,
      })
    }
  }

  return (
    <Menu.Root
      modal={false}
      onOpenChange={(open) => {
        if (open) setFeedback(undefined)
      }}
    >
      <Menu.Trigger
        render={<Button variant="ghost" size="icon-sm" />}
        aria-label={`Copy formats for ${name}`}
        title={result?.message ?? "Copy as…"}
      >
        {result?.ok ? <Check /> : <Copy />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} collisionPadding={12}>
          <Menu.Popup className="min-w-38 origin-(--transform-origin) rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-lg outline-none motion-safe:transition-[opacity,scale,filter] motion-safe:data-ending-style:scale-95 motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:scale-95 motion-safe:data-starting-style:opacity-0">
            {logoFormats.map((format) => {
              const Icon = formatIcons[format.key]
              return (
                <Menu.Item
                  key={format.key}
                  onClick={() => void copy(format)}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                  Copy {format.label}
                </Menu.Item>
              )
            })}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
      <span role="status" className="sr-only">
        {result?.message}
      </span>
    </Menu.Root>
  )
}
