import svgpath from "svgpath"
import type { PathPart, Pose, PartMotion } from "./types"

type Segment = [string, ...number[]]
export type Contour = PathPart & { segments: Segment[]; data: string }
export type DrawingPath = {
  element: SVGPathElement
  original: string
  parts: Contour[]
}

const svgNamespace = "http://www.w3.org/2000/svg"
const round = (n: number) => Math.round(n * 1000) / 1000
const pathData = (segments: Segment[]) =>
  segments.map((segment) => segment.join(" ")).join("")

function split(data: string) {
  const contours: Segment[][] = []
  svgpath(data)
    .abs()
    .unshort()
    .unarc()
    .iterate((segment, _, x, y) => {
      const [command] = segment
      if (command === "M") contours.push([])
      const part = contours.at(-1)
      const line: Segment | undefined =
        command === "H"
          ? ["L", segment[1], y]
          : command === "V"
            ? ["L", x, segment[1]]
            : command === "L"
              ? segment
              : undefined
      if (line) {
        const [, toX, toY] = line
        if (Math.hypot(toX - x, toY - y) > 4)
          part?.push(["L", (toX + x) / 2, (toY + y) / 2])
        part?.push(line)
      } else {
        part?.push(segment)
      }
    })
  return contours
}

export function measureDrawing(svg: SVGSVGElement): DrawingPath[] {
  const paths = Array.from(svg.querySelectorAll("path"))
  const probe = document.createElementNS(svgNamespace, "path")
  probe.setAttribute("visibility", "hidden")
  svg.append(probe)
  let index = 0
  try {
    return paths.map((element, path) => {
      const original = element.getAttribute("d") ?? ""
      const fill =
        (element.getAttribute("fill") ?? svg.getAttribute("fill")) !== "none"
      const stroke =
        (element.getAttribute("stroke") ??
          svg.getAttribute("stroke") ??
          "none") !== "none"
      const tint = element.hasAttribute("fill-opacity")
      const parts = split(original).map((segments, contour): Contour => {
        const data = pathData(segments)
        probe.setAttribute("d", data)
        const { x, y, width, height } = probe.getBBox()
        return {
          index: index++,
          path,
          contour,
          x,
          y,
          width,
          height,
          fill,
          stroke,
          tint,
          cx: x + width / 2,
          cy: y + height / 2,
          closed: segments.at(-1)?.[0].toUpperCase() === "Z",
          segments,
          data,
        }
      })
      return { element, original, parts }
    })
  } finally {
    probe.remove()
  }
}

const rest: Pose = { at: 0 }
const end: Pose = { at: 1 }
const between = (a: number, b: number, t: number) => a + (b - a) * t

export function moveContour(
  contour: Contour,
  step: PartMotion,
  progress: number
) {
  const nextIndex = step.poses.findIndex((pose) => pose.at > progress)
  const after = step.poses[nextIndex] ?? end
  const before =
    (nextIndex < 0 ? step.poses.at(-1) : step.poses[nextIndex - 1]) ?? rest
  const fraction = Math.max(
    0,
    Math.min(1, (progress - before.at) / (after.at - before.at || 1))
  )
  const eased = fraction * fraction * (3 - 2 * fraction)
  const x = between(before.x ?? 0, after.x ?? 0, eased)
  const y = between(before.y ?? 0, after.y ?? 0, eased)
  const sx = between(before.scaleX ?? 1, after.scaleX ?? 1, eased)
  const sy = between(before.scaleY ?? 1, after.scaleY ?? 1, eased)
  const angle =
    (between(before.rotate ?? 0, after.rotate ?? 0, eased) * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const [cx, cy] = before.origin ?? after.origin ?? [contour.cx, contour.cy]
  let radius = step.region?.radius
  if (step.region && radius) {
    const { x, y } = step.region
    let nearest = Infinity
    for (const [, ...points] of contour.segments)
      for (let i = 0; i < points.length; i += 2)
        nearest = Math.min(
          nearest,
          Math.hypot(points[i] - x, points[i + 1] - y)
        )
    if (Number.isFinite(nearest)) radius = Math.max(radius, nearest / 0.52)
  }
  return contour.segments
    .map(([command, ...points]) => {
      const coordinates = [command]
      for (let i = 0; i < points.length; i += 2) {
        const px = points[i],
          py = points[i + 1]
        const dx = (px - cx) * sx
        const dy = (py - cy) * sy
        let weight = 1
        if (step.region && radius) {
          const { x, y } = step.region
          const near = Math.max(0, 1 - Math.hypot(px - x, py - y) / radius)
          weight = near * near
        }
        coordinates.push(
          String(round(between(px, cx + dx * cos - dy * sin + x, weight)))
        )
        coordinates.push(
          String(round(between(py, cy + dx * sin + dy * cos + y, weight)))
        )
      }
      return coordinates.join(" ")
    })
    .join("")
}
