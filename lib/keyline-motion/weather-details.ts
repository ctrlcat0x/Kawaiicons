import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

const track = (
  parts: readonly PathPart[],
  poses: Pose[],
  region?: PartMotion["region"]
): PartMotion[] =>
  parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
const size = (part: PathPart) => Math.hypot(part.width, part.height)
const drift =
  (x: number, y: number, radius = 8) =>
  (drawing: readonly PathPart[]) =>
    track(
      drawing,
      [
        { at: 0.32, x: -0.55, y: 0.32 },
        { at: 0.61, x: 1.25, y: -0.82 },
      ],
      { x, y, radius }
    )
const cloudTip = drift(9, 7, 9)

const corner =
  (poses: Pose[], point: readonly [number, number] = [17.5, 17.5]) =>
  (drawing: readonly PathPart[]) => {
    const badge = drawing.filter(
      ({ x, y, width, height }) =>
        x > 10.6 && y > 10.5 && width < 12 && height < 12
    )
    if (badge.length) return track(badge, poses)
    return track(drawing, poses, { x: point[0], y: point[1], radius: 6.8 })
  }

function ripple(drawing: readonly PathPart[], bandY = 15) {
  const bands = drawing.filter(
    ({ width, height, cy }) => width > 6 && height < 3.75 && cy > bandY - 5
  )
  if (!bands.length) return drift(12, bandY, 12)(drawing)
  return [...bands]
    .sort((a, b) => a.cy - b.cy)
    .map((band, i) => ({
      parts: [band.index],
      poses: [
        { at: 0.23 + (i % 3) * 0.07, x: i % 2 ? 0.7 : -0.6, scaleX: 0.94 },
        { at: 0.55 + (i % 3) * 0.07, x: i % 2 ? -1.1 : 1.1 },
      ],
    }))
}

const rays =
  (x: number, y: number, visible?: (part: PathPart) => boolean) =>
  (drawing: readonly PathPart[]) => {
    const pieces = drawing.filter(
      (part) =>
        size(part) < 7 &&
        Math.hypot(part.cx - x, part.cy - y) > 4 &&
        (!visible || visible(part))
    )
    if (!pieces.length)
      return track(
        drawing,
        [{ at: 0.55, scaleX: 1.12, scaleY: 1.14, origin: [x, y] }],
        { x, y: y - 4, radius: 8 }
      )
    return pieces.map((part): PartMotion => {
      const direction = Math.atan2(part.cy - y, part.cx - x)
      const room = Math.min(
        part.x,
        part.y,
        24 - part.x - part.width,
        24 - part.y - part.height
      )
      const travel = Math.max(0.18, Math.min(1.02, room - 0.25))
      const dx = Math.cos(direction),
        dy = Math.sin(direction)
      return {
        parts: [part.index],
        poses: [
          {
            at: 0.24,
            x: -dx * 0.65,
            y: -dy * 0.65,
            scaleX: 0.82,
            scaleY: 0.82,
          },
          {
            at: 0.56,
            x: dx * travel,
            y: dy * travel,
            scaleX: 1.035,
            scaleY: 1.035,
          },
        ],
      }
    })
  }

const crescent = (x: number, y: number) => (drawing: readonly PathPart[]) =>
  track(
    drawing.filter((part) => size(part) > 5),
    [
      { at: 0.25, x: -0.45, rotate: -4, origin: [x - 2, y + 4] },
      { at: 0.6, x: 0.75, rotate: 5, origin: [x - 2, y + 4] },
    ],
    { x, y, radius: 8.8 }
  )

const horizon =
  (rise: boolean, doubled = false) =>
  (drawing: readonly PathPart[]) => {
    const arc = drawing.filter(
      ({ cy, cx, height, width }) =>
        cx > 6 && cx < 18 && cy < 14 && height > 2 && width > 3 && width < 19
    )
    const sky = { x: 12, y: doubled ? 8 : 9.5, radius: doubled ? 9 : 8 }
    const y = rise ? -1.75 : 1.45
    return track(
      arc.length ? arc : drawing,
      [
        { at: 0.33, y: -y * 0.2 },
        { at: 0.58, y },
      ],
      sky
    )
  }

const mercury =
  (direction: number, capped = false) =>
  (drawing: readonly PathPart[]) => {
    const tube = drawing.filter(
      (part) =>
        part.width < 7 && part.height > 2 && part.height < 17 && part.cy > 7
    )
    const center = tube[0]?.cx ?? (capped ? 9 : 12)
    const y = direction * -1.4
    return track(
      tube.length ? tube : drawing,
      [
        { at: 0.29, y: -y * 0.32, scaleY: 0.9, origin: [center, 18] },
        { at: 0.58, y, scaleY: 1.16, origin: [center, 18] },
      ],
      { x: center, y: capped ? 13 : 11, radius: 7 }
    )
  }

function spectrum(drawing: readonly PathPart[]): PartMotion[] {
  const arches = drawing.filter(
    ({ width, height }) => width > 5 && height > 2 && height < 16
  )
  const entries = arches.length ? arches : drawing
  return entries.slice(0, 6).map((part, i) => ({
    parts: [part.index],
    region: {
      x: part.cx,
      y: part.y + 0.6,
      radius: Math.min(12, part.width * 0.52),
    },
    poses: [
      {
        at: 0.35 + i * 0.065,
        y: -0.95,
        scaleY: 1.06,
        origin: [part.cx, part.y + part.height],
      },
    ],
  }))
}

const canopy =
  (closed = false) =>
  (drawing: readonly PathPart[]) => {
    const parts = drawing.filter(
      (part) => !(closed && !part.closed && part.width > 18 && part.height > 18)
    )
    return track(
      parts,
      [
        { at: 0.32, scaleX: 0.91, y: 0.8, origin: [12, 4] },
        { at: 0.61, scaleX: 1.075, y: -0.58, origin: [12, 4] },
      ],
      { x: 12, y: 8, radius: 12 }
    )
  }

export const weatherDetailMotions: MotionSet = {
  "cloud-alert": corner([
    { at: 0.28, y: -0.9, scaleY: 1.16 },
    { at: 0.54, y: 0.35 },
  ]),
  "cloud-check": corner([{ at: 0.54, y: -0.82, rotate: -8, origin: [18, 18] }]),
  "cloud-cog": corner([
    { at: 0.26, rotate: -5, origin: [18, 18] },
    { at: 0.62, rotate: 19, origin: [18, 18] },
  ]),
  "cloud-moon": crescent(6, 6),
  "cloud-off"(drawing) {
    const ink = drawing.filter(
      ({ width, height, closed, stroke }) =>
        !(stroke && !closed && width > 17 && height > 17)
    )
    return cloudTip(ink.length ? ink : drawing)
  },
  "cloud-plus": corner([
    { at: 0.3, scaleX: 0.85, scaleY: 0.85, origin: [18, 18] },
    { at: 0.56, scaleX: 1.13, scaleY: 1.13, origin: [18, 18] },
  ]),
  "cloud-rainbow": spectrum,
  "cloud-search": corner([
    { at: 0.32, x: -0.7, y: -0.48 },
    { at: 0.61, x: 0.62, y: 0.22 },
  ]),
  "cloud-sun": rays(8, 7, (part) => part.x < 13 && part.cy < 12),
  "cloud-sync": corner([
    { at: 0.24, rotate: -6, origin: [18, 17] },
    { at: 0.63, rotate: 19, origin: [18, 17] },
  ]),
  "cloud-x": corner([
    { at: 0.29, rotate: -10, origin: [18, 18] },
    { at: 0.58, rotate: 8, origin: [18, 18] },
  ]),
  "droplet-degree"(drawing) {
    const ring = drawing.filter(
      ({ width, height, cx, cy }) =>
        width < 6 && height < 6 && cx > 14 && cy < 10
    )
    return ring.length
      ? track(ring, [{ at: 0.54, y: -0.65, scaleX: 1.18, scaleY: 1.18 }])
      : drift(17, 6)(drawing)
  },
  haze: (drawing) => ripple(drawing, 15),
  humidity: (drawing) => ripple(drawing, 17),
  moon: crescent(12, 6),
  "moon-haze": (drawing) => ripple(drawing, 17),
  "moon-star"(drawing) {
    const star = drawing.filter(
      ({ x, y, height, width, cx }) =>
        x > 12 && y < 8 && height <= 9 && width <= 9 && cx > 15
    )
    return star.length
      ? track(star, [
          { at: 0.28, scaleX: 0.76, scaleY: 0.76, origin: [19, 5.5] },
          {
            at: 0.56,
            scaleX: 1.15,
            scaleY: 1.15,
            rotate: 6,
            origin: [19, 5.5],
          },
        ])
      : drift(19, 5.5, 6)(drawing)
  },
  "moon-z"(drawing) {
    const z = drawing.filter(
      ({ x, y, width, height }) => x > 10 && y < 10 && width < 12 && height < 10
    )
    return z.length
      ? z.map((part, i) => ({
          parts: [part.index],
          poses: [
            {
              at: 0.38 + i * 0.1,
              x: 0.72,
              y: -0.65,
              scaleX: 0.94,
              scaleY: 0.94,
            },
          ],
        }))
      : crescent(12, 6)(drawing)
  },
  parasol: canopy(),
  rainbow: spectrum,
  sun: rays(12, 12),
  "sun-dim": rays(12, 12),
  "sun-horizon": horizon(true),
  "sun-medium": rays(12, 12),
  "sun-moon": rays(8, 8, (part) => part.cx < 13 && part.cy < 13),
  "sun-rain"(drawing) {
    const rain = drawing.filter(
      ({ cy, width, height }) =>
        cy > 18 && width < 5 && height > 1 && height < 6
    )
    return rain.length
      ? rain.map((drop, i) => ({
          parts: [drop.index],
          poses: [
            { at: 0.25 + i * 0.075, y: -0.9, x: 0.5 },
            { at: 0.5 + i * 0.075, y: 0.7, x: -0.35 },
          ],
        }))
      : ripple(drawing, 18)
  },
  sunrise: horizon(true),
  "sunrise-2": horizon(true, true),
  sunset: horizon(false),
  "sunset-2": horizon(false, true),
  "temperature-empty": mercury(-1),
  "temperature-full": mercury(1),
  "temperature-half": mercury(1),
  "temperature-high": mercury(1),
  "temperature-quarter": mercury(-1),
  thermometer(drawing) {
    const marks = drawing.filter(
      ({ cx, cy, width, height }) =>
        cx > 7 && cy < 17 && width < 5 && height < 5
    )
    return marks.length
      ? [...marks]
          .sort((a, b) => a.cx - b.cx)
          .map((mark, i) => ({
            parts: [mark.index],
            poses: [{ at: 0.32 + i * 0.11, x: 0.68, y: -0.68 }],
          }))
      : drift(15, 8, 7)(drawing)
  },
  "thermometer-snowflake": mercury(-1, true),
  "thermometer-sun": mercury(1, true),
  umbrella: canopy(),
  "umbrella-off": canopy(true),
}
