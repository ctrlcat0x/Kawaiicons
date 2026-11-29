"use client"

import { useEffect, useRef, type ReactNode } from "react"

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

export function PageReveals({
  children,
  id,
  className,
}: {
  children: ReactNode
  id?: string
  className?: string
}) {
  const pageRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const root = pageRef.current
    if (!root || reducedMotion || !("IntersectionObserver" in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue

          const element = target as HTMLElement
          if (element.contains(document.activeElement)) {
            element.dataset.revealed = "done"
          } else {
            const order = Number(element.dataset.reveal)
            element.style.setProperty("--reveal-delay", `${order * 55}ms`)
            element.dataset.revealed = "running"
          }
          observer.unobserve(element)
        }
      },
      { rootMargin: "0px 0px -12px" }
    )

    function finishReveal(event: Event) {
      if (!(event.target instanceof HTMLElement)) return
      const element =
        event.type === "focusin"
          ? event.target.closest<HTMLElement>('[data-revealed="running"]')
          : event.target
      if (element?.dataset.revealed === "running") {
        element.dataset.revealed = "done"
      }
    }

    root.addEventListener("animationend", finishReveal)
    root.addEventListener("focusin", finishReveal)
    root
      .querySelectorAll("[data-reveal]:not([data-revealed])")
      .forEach((element) => observer.observe(element))

    return () => {
      observer.disconnect()
      root.removeEventListener("animationend", finishReveal)
      root.removeEventListener("focusin", finishReveal)
      root
        .querySelectorAll<HTMLElement>('[data-revealed="running"]')
        .forEach((element) => {
          element.dataset.revealed = "done"
        })
    }
  }, [reducedMotion])

  return (
    <div id={id} ref={pageRef} className={className}>
      {children}
    </div>
  )
}
