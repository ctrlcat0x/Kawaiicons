import { animalsAndLawMotions } from "./keyline-motion/animals-law"
import { artMotions } from "./keyline-motion/art"
import { calendarMotions } from "./keyline-motion/calendar"
import { chartMotions } from "./keyline-motion/charts"
import { measureDrawing, moveContour } from "./keyline-motion/contours"
import { diagramMotions } from "./keyline-motion/diagrams"
import { educationMotions } from "./keyline-motion/education"
import { emojiMotions } from "./keyline-motion/emoji"
import { foodMotions } from "./keyline-motion/food"
import { healthMotions } from "./keyline-motion/health"
import { keyboardMotions } from "./keyline-motion/keyboard"
import { mathMotions } from "./keyline-motion/math"
import { natureMotions } from "./keyline-motion/nature"
import { scienceMotions } from "./keyline-motion/science"
import { securityMotions } from "./keyline-motion/security"
import { timeMotions } from "./keyline-motion/time"
import { toolsMotions } from "./keyline-motion/tools"
import { transportMotions } from "./keyline-motion/transport"
import { weatherMotions } from "./keyline-motion/weather"
import { weatherDetailMotions } from "./keyline-motion/weather-details"
import { semanticMotion } from "./keyline-motion/semantic"
import { symbolsMotions } from "./keyline-motion/symbols"
import { sportsMotions } from "./keyline-motion/sports"
import type { PartMotion } from "./keyline-motion/types"

const svgNamespace = "http://www.w3.org/2000/svg"
const drawingAttributes = new Set([
  "clip-rule",
  "d",
  "fill",
  "fill-opacity",
  "fill-rule",
  "height",
  "stroke",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-opacity",
  "stroke-width",
  "viewBox",
  "width",
  "xmlns",
])

function drawing(markup: string) {
  const root = new DOMParser().parseFromString(
    markup,
    "image/svg+xml"
  ).documentElement
  if (root.localName !== "svg" || root.namespaceURI !== svgNamespace)
    throw new Error("Invalid icon SVG")
  const paths = Array.from(root.children)
  if (
    !paths.length ||
    paths.some(
      (path) =>
        path.localName !== "path" ||
        path.namespaceURI !== svgNamespace ||
        path.children.length
    ) ||
    [root, ...paths].some((node) =>
      Array.from(node.attributes).some(
        ({ name, value }) =>
          !drawingAttributes.has(name) || /url\s*\(/i.test(value)
      )
    )
  )
    throw new Error("Unexpected icon markup")
  return document.importNode(root, true) as unknown as SVGSVGElement
}

const authoredMotions = {
  ...animalsAndLawMotions,
  ...artMotions,
  ...calendarMotions,
  ...chartMotions,
  ...diagramMotions,
  ...educationMotions,
  ...emojiMotions,
  ...foodMotions,
  ...healthMotions,
  ...keyboardMotions,
  ...mathMotions,
  ...natureMotions,
  ...scienceMotions,
  ...securityMotions,
  ...sportsMotions,
  ...symbolsMotions,
  ...timeMotions,
  ...toolsMotions,
  ...transportMotions,
  ...weatherMotions,
  ...weatherDetailMotions,
}
const duration = 480

export function mountKeylineMotion(
  host: HTMLElement,
  markup: string,
  name: string,
  category: string
) {
  const svg = drawing(markup)
  svg.style.overflow = "visible"
  host.replaceChildren(svg)
  const paths = measureDrawing(svg)
  const parts = paths.flatMap((path) => path.parts)
  const recipe = Object.hasOwn(authoredMotions, name)
    ? authoredMotions[name](parts)
    : undefined
  const motion = recipe?.some((track) => track.parts.length)
    ? recipe
    : semanticMotion(name, category, parts)
  const byPart = new Map<number, PartMotion>()
  for (const track of motion)
    for (const part of track.parts) byPart.set(part, track)
  const moving = paths.filter(({ parts }) =>
    parts.some(({ index }) => byPart.has(index))
  )
  let frame = 0

  function restore() {
    for (const { element, original } of moving)
      element.setAttribute("d", original)
  }

  function paint(progress: number) {
    for (const { element, parts } of moving) {
      element.setAttribute(
        "d",
        parts
          .map((part) => {
            const motion = byPart.get(part.index)
            return motion ? moveContour(part, motion, progress) : part.data
          })
          .join("")
      )
    }
  }

  return {
    hover(next: boolean) {
      if (!next || frame || !moving.length) return
      const start = performance.now()
      const tick = (time: number) => {
        const progress = Math.max(0, (time - start) / duration)
        if (progress >= 1) {
          frame = 0
          restore()
        } else {
          paint(progress)
          frame = requestAnimationFrame(tick)
        }
      }
      frame = requestAnimationFrame(tick)
    },
    destroy() {
      cancelAnimationFrame(frame)
      frame = 0
      restore()
    },
  }
}
