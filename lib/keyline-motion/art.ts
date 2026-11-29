import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

const size = (part: PathPart) => part.width * part.height
const bigger = (a: PathPart, b: PathPart) => size(b) - size(a)
const track = (
  parts: readonly PathPart[],
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion[] =>
  parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []

const bendCorner = (x: number, y: number) => (drawing: readonly PathPart[]) =>
  track(
    drawing,
    [
      { at: 0.45, x, y },
      { at: 0.7, x: -x * 0.2, y: -y * 0.2 },
    ],
    { x: 18, y: 6, radius: 8 }
  )

const lineJoin = (x: number, y: number) => (drawing: readonly PathPart[]) =>
  track(
    drawing.filter(({ x }) => x < 6),
    [
      { at: 0.48, x, y },
      { at: 0.7, x: -x * 0.2, y: -y * 0.2 },
    ],
    { x: 6, y: 6, radius: 8 }
  )

type Point = readonly [number, number]
type Slope = 1 | -1

function dragHandle(
  anchor: Point,
  x: number,
  y: number,
  left: Slope,
  right: Slope
) {
  return (drawing: readonly PathPart[]): PartMotion[] => {
    const [cx, cy] = anchor
    const handles = drawing.filter(
      (part) =>
        part.closed &&
        part.width <= 6.2 &&
        part.height <= 6.2 &&
        Math.hypot(part.cx - cx, part.cy - cy) < 1.1
    )
    const motion = [
      { at: 0.2, x: -x * 0.16, y: -y * 0.16 },
      { at: 0.57, x, y },
    ]
    const links = drawing.flatMap((part) => {
      if (part.closed || !part.stroke) return []
      const slope = part.cx < cx ? left : right
      const ends: [Point, Point] = [
        [part.x, part.y + (slope === -1 ? part.height : 0)],
        [part.x + part.width, part.y + (slope === 1 ? part.height : 0)],
      ]
      if (part.width < 0.01) {
        ends[0] = [part.x, part.y]
        ends[1] = [part.x, part.y + part.height]
      }
      const fromHandle = ([x, y]: Point) => Math.hypot(x - cx, y - cy)
      ends.sort((a, b) => fromHandle(a) - fromHandle(b))
      const [attached, fixed] = ends
      if (fromHandle(attached) > 3.8) return []
      const vx = attached[0] - fixed[0]
      const vy = attached[1] - fixed[1]
      const length = Math.hypot(vx, vy)
      if (length < 1) return []
      return track(
        [part],
        motion.map(({ at, x, y }): Pose => {
          const scale = Math.hypot(vx + x, vy + y) / length
          // A straight link keeps its far endpoint fixed and follows the moving handle.
          const rotate = Math.atan2(
            vx * (vy + y) - vy * (vx + x),
            vx * (vx + x) + vy * (vy + y)
          )
          return {
            at,
            rotate: (rotate * 180) / Math.PI,
            scaleX: scale,
            scaleY: scale,
            origin: fixed,
          }
        })
      )
    })
    return [...track(handles, motion), ...links]
  }
}

export const artMotions: MotionSet = {
  blur: (drawing) =>
    drawing
      .filter(({ width, height }) => width < 3.5 && height < 3.5)
      .flatMap((part) => {
        const distance = Math.hypot(part.cx - 12, part.cy - 12)
        return track(
          [part],
          [
            {
              at: 0.23 + Math.min(0.44, distance * 0.044),
              scaleX: part.width < 2.5 ? 1.32 : 0.72,
              scaleY: part.width < 2.5 ? 1.32 : 0.72,
            },
          ]
        )
      }),
  brush: (drawing) =>
    track(
      drawing.filter(({ x, y, tint }) => x < 3 && (y > 12 || tint)),
      [
        { at: 0.4, x: 1.9, y: 0.65 },
        { at: 0.67, x: -0.62, y: -0.47 },
      ],
      { x: 4.3, y: 19.8, radius: 7 }
    ),
  "corner-chamfer": bendCorner(-1.5, 1.4),
  "corner-inverted": bendCorner(-1.5, 1.55),
  "corner-notch": bendCorner(-1.65, 1.3),
  "corner-sharp": bendCorner(-1.5, 1.5),
  curves(drawing) {
    const shell = [...drawing].sort(bigger)[0]
    return track(
      drawing.filter(
        (part) => part !== shell || (part.fill && !part.tint && !part.stroke)
      ),
      [
        { at: 0.47, y: -2.2, x: -0.55 },
        { at: 0.72, y: 0.7 },
      ],
      { x: 12, y: 12, radius: 11 }
    )
  },
  easel: (drawing) =>
    track(
      drawing.filter(({ closed, cy }) => closed && cy < 12),
      [
        { at: 0.42, x: 0.85, y: 0.7 },
        { at: 0.67, x: -0.38, y: -0.2 },
      ],
      { x: 18, y: 3, radius: 9 }
    ),
  "gradient-linear"(drawing) {
    const shell = [...drawing].sort(bigger)[0]
    return drawing
      .filter((part) => part !== shell)
      .sort((a, b) => a.cx - b.cx || a.width - b.width)
      .flatMap((band, index) =>
        track([band], [{ at: 0.32 + index * 0.1, x: 1.65, y: 1.65 }], {
          x: band.cx,
          y: band.cy,
          radius: Math.min(9, band.width * 0.7),
        })
      )
  },
  "line-dashed": (drawing) =>
    [...drawing]
      .sort((a, b) => a.cx - b.cx)
      .flatMap((dash, i) =>
        track(
          [dash],
          [
            {
              at: 0.28 + i * 0.12,
              x: 0.3,
              scaleX: dash.width > 3 ? 1.24 : 1.46,
            },
          ]
        )
      ),
  scribble: (drawing) =>
    track(
      drawing,
      [
        { at: 0.36, x: 0.8, y: -1.95 },
        { at: 0.64, x: -0.4, y: 0.75 },
      ],
      { x: 21, y: 19.6, radius: 7 }
    ),
  spool(drawing) {
    const winding = drawing.filter(
      ({ width, cy }) => width > 8 && width < 14 && cy > 7 && cy < 17
    )
    return track(
      winding,
      [
        { at: 0.42, y: -1.7 },
        { at: 0.68, y: 0.46 },
      ],
      { x: 12, y: 12, radius: 10 }
    )
  },
  "square-round-corner": dragHandle([11, 11], 1.35, 1.35, 1, 1),
  "stroke-line-join-bevel": lineJoin(1.5, 1.5),
  "stroke-line-join-miter": lineJoin(-0.85, -0.8),
  "stroke-line-join-round": lineJoin(1.8, 1.7),
  "vector-corner": dragHandle([12, 7], 0.4, -1.85, -1, 1),
  "vector-distort": dragHandle([19, 8], 0.9, -1.75, 1, -1),
  "vector-point-minus": (drawing) =>
    track(
      drawing.filter(
        ({ cx, cy, height }) => cx > 16 && cy > 16 && height < 0.1
      ),
      [
        { at: 0.48, scaleX: 0.55 },
        { at: 0.66, scaleX: 1.12 },
      ]
    ),
  "vector-polygon": dragHandle([12, 4], 1.3, -1.2, -1, 1),
  "vector-skew": dragHandle([19, 5], 1.7, 0.3, 1, -1),
  "vector-square": dragHandle([19, 5], -1.35, 1.6, 1, 1),
}
