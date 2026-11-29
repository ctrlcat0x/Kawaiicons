"use client"

import { useEffect, useState } from "react"

export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id))
    let frame = 0

    function sync() {
      frame = 0
      const readingLine = Math.min(160, window.innerHeight * 0.3)
      const index = sections.findLastIndex(
        (section) =>
          section && section.getBoundingClientRect().top <= readingLine
      )
      setActive(Math.max(index, 0))
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync)
    }

    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    window.addEventListener("hashchange", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      window.removeEventListener("hashchange", schedule)
    }
  }, [ids])
  return active
}
