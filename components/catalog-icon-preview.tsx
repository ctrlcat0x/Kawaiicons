"use client"

import { useEffect, useRef } from "react"

import { AssetImage } from "@/components/catalog-ui"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { assetUrl, type CatalogIcon, type LayeredFinish } from "@/lib/catalog"
import { cn } from "@/lib/utils"

type PreviewController = { hover: (on: boolean) => void; destroy: () => void }
type MotionRuntime = {
  mountIcon: (
    host: HTMLElement,
    icon: unknown,
    options: { size: number; color: string; variant: string }
  ) => PreviewController
}
type MotionGroup = { icons: Record<string, (() => unknown) | undefined> }

function loadMotionModule(name: string) {
  return import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */
    `/catalog-assets/motion/${name}.js`
  )
}

export function CatalogIconPreview({
  icon,
  style,
  color,
  size,
  finish,
  className,
  trigger = "self",
}: {
  icon: CatalogIcon
  style: string
  color: string
  size: number
  finish?: LayeredFinish
  className?: string
  trigger?: "self" | "parent"
}) {
  const rest = useRef<HTMLSpanElement>(null)
  const live = useRef<HTMLSpanElement>(null)
  const reduced = usePrefersReducedMotion()
  const nativeMotion = icon.nativeMotion.includes(style)
  const name = icon.name
  const category = icon.category
  const artwork = assetUrl(
    "icons",
    `${style}/${icon.id}.svg`,
    color,
    undefined,
    finish
  )

  useEffect(() => {
    const still = rest.current
    const layer = live.current
    const wrapper = layer?.parentElement
    const host = trigger === "parent" ? wrapper?.parentElement : wrapper
    if (reduced || !host || !layer || !still) return

    const family = style === "layered" || style === "two-tone" ? style : "line"
    const variant = family === "layered" ? (finish ?? "color") : style
    let hover = host.matches(":hover") && matchMedia("(hover: hover)").matches
    let focus = host.matches(":focus-visible")
    let tapping = false
    let tapTimer: number | undefined
    let controller: PreviewController | undefined
    let disposed = false
    let loading = false
    const request = new AbortController()
    const isActive = () => hover || focus || tapping

    const sync = async () => {
      const active = isActive()
      if (controller) {
        controller.hover(active)
        return
      }
      if (!active || loading) return
      loading = true
      try {
        if (nativeMotion) {
          const [runtime, group]: [MotionRuntime, MotionGroup] =
            await Promise.all([
              loadMotionModule("runtime"),
              loadMotionModule(name[0].toLowerCase()),
            ])
          if (disposed || !isActive()) return
          const makeIcon = group.icons[`${family}/${name}`]
          if (!makeIcon) return
          controller = runtime.mountIcon(layer, makeIcon(), {
            size,
            color,
            variant,
          })
        } else {
          const [{ mountKeylineMotion }, response] = await Promise.all([
            import("@/lib/keyline-motion"),
            fetch(artwork, { signal: request.signal }),
          ])
          if (!response.ok) return
          const markup = await response.text()
          if (disposed || !isActive()) return
          controller = mountKeylineMotion(layer, markup, name, category)
        }
        controller.hover(true)
        still.style.visibility = "hidden"
      } catch {
        if (!disposed) {
          controller?.destroy()
          controller = undefined
          layer.replaceChildren()
        }
      } finally {
        loading = false
      }
    }

    const enter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      hover = true
      void sync()
    }
    const leave = () => {
      hover = false
      void sync()
    }
    const focusIn = () => {
      focus = host.matches(":focus-visible")
      void sync()
    }
    const focusOut = () => {
      focus = false
      void sync()
    }
    const tap = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || trigger !== "self") return
      tapping = true
      void sync()
      window.clearTimeout(tapTimer)
      tapTimer = window.setTimeout(() => {
        tapping = false
        void sync()
      }, 600)
    }

    host.addEventListener("pointerenter", enter)
    host.addEventListener("pointerleave", leave)
    host.addEventListener("focusin", focusIn)
    host.addEventListener("focusout", focusOut)
    host.addEventListener("pointerup", tap)
    void sync()
    return () => {
      disposed = true
      request.abort()
      window.clearTimeout(tapTimer)
      host.removeEventListener("pointerenter", enter)
      host.removeEventListener("pointerleave", leave)
      host.removeEventListener("focusin", focusIn)
      host.removeEventListener("focusout", focusOut)
      host.removeEventListener("pointerup", tap)
      controller?.destroy()
      layer.replaceChildren()
      still.style.removeProperty("visibility")
    }
  }, [
    artwork,
    category,
    color,
    finish,
    name,
    nativeMotion,
    reduced,
    size,
    style,
    trigger,
  ])

  return (
    <span
      aria-hidden="true"
      className={cn("relative inline-grid place-items-center", className)}
    >
      <span ref={rest} className="flex size-full items-center justify-center">
        <AssetImage
          src={artwork}
          size={size}
          className={className ? "size-full" : undefined}
        />
      </span>
      <span
        ref={live}
        className="pointer-events-none absolute inset-0 [&>svg]:size-full"
      />
    </span>
  )
}
