import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

type Region = NonNullable<PartMotion["region"]>

function track(
  parts: readonly PathPart[],
  poses: readonly Pose[],
  region?: Region
): PartMotion[] {
  return parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
}

type Select = (part: PathPart) => boolean

function deform(select: Select, poses: readonly Pose[], region?: Region) {
  return (drawing: readonly PathPart[]) =>
    track(drawing.filter(select), poses, region)
}

const center = [12, 12] as const
const inset = ({ x, y, width, height }: PathPart) =>
  x > 2.8 || y > 2.8 || width < 19 || height < 19
const outline = ({ stroke }: PathPart) => stroke
const rolling = (angle: number) => (drawing: readonly PathPart[]) => {
  const seams = drawing.filter(inset)
  return track(seams.length ? seams : drawing.filter(({ tint }) => tint), [
    { at: 0.24, rotate: -angle * 0.17, origin: center },
    { at: 0.6, rotate: angle, origin: center },
    { at: 0.79, rotate: angle * 0.46, origin: center },
  ])
}

const flutter: readonly Pose[] = [
  { at: 0.28, y: -1.25, x: 0.35 },
  { at: 0.54, y: 1.35, x: -0.45 },
  { at: 0.77, y: -0.6 },
]

export const sportsMotions: MotionSet = {
  "american-football": deform(
    ({ width, height, tint }) => !tint && width < 11 && height < 11,
    [
      { at: 0.26, x: -0.45, y: 0.45 },
      { at: 0.58, x: 1.15, y: -1.15 },
      { at: 0.78, x: 0.45, y: -0.45 },
    ]
  ),
  baseball: rolling(14),
  basketball: rolling(16),
  "bowling-ball": deform(
    ({ width, height }) => width < 5 && height < 5,
    [
      { at: 0.27, rotate: -3, origin: center },
      { at: 0.66, rotate: 24, origin: center },
    ]
  ),
  "chess-rook": deform(
    ({ width, height }) => width > 11 && height > 14,
    [
      { at: 0.35, y: -0.56 },
      { at: 0.6, y: 0.55, scaleX: 1.045, origin: [12, 3] },
    ],
    { x: 12, y: 2, radius: 10 }
  ),
  "cricket-bat": deform(
    ({ x, y, width, height, closed }) =>
      closed && x > 14 && y > 14 && width <= 7 && height <= 7,
    [
      { at: 0.3, x: 0.32, y: 0.58, scaleY: 0.87 },
      { at: 0.57, x: -1.05, y: -2.45, scaleY: 1.045 },
      { at: 0.8, x: -0.4, y: -0.75 },
    ]
  ),
  dumbbell: deform(
    ({ cx, cy, width, height }) =>
      (cx > 14 && cy < 10) || (width > 6 && height > 6 && cy < 12),
    [
      { at: 0.31, y: -1.35, x: 0.37 },
      { at: 0.61, y: 0.35 },
    ],
    { x: 17, y: 7, radius: 10 }
  ),
  "flag-chequered": deform(
    ({ x, width, y }) => x + width >= 10 && y < 12,
    flutter,
    { x: 21, y: 7.8, radius: 11 }
  ),
  "golf-hole": deform(
    ({ x, y, width, height }) => x >= 9 && y < 5 && width >= 5 && height < 9,
    flutter,
    { x: 18, y: 5.5, radius: 7 }
  ),
  // The following outline details shift as graphic accents. They depict no action.
  gun: deform(
    ({ width, height, y, cx, stroke }) =>
      stroke && width < 1 && height <= 3 && y < 5 && cx > 17,
    [{ at: 0.46, scaleY: 0.61 }]
  ),
  "hockey-puck": deform(
    ({ width, height }) => width > 16 && height <= 11,
    [
      { at: 0.29, x: -0.43, y: 0.24 },
      { at: 0.56, x: 0.75, y: -0.55 },
    ],
    { x: 20, y: 10, radius: 13 }
  ),
  "hockey-sticks": deform(
    ({ x, y, width }) => y >= 13 && x < 6 && width < 8,
    [
      { at: 0.36, y: -1.05, rotate: 9, origin: [7, 16.5] },
      { at: 0.64, y: 0.37, rotate: -4, origin: [7, 16.5] },
    ],
    { x: 3.5, y: 20, radius: 7 }
  ),
  "ice-skate": deform(
    ({ width, y, height }) => y > 16 && width > 12 && height < 7,
    [
      { at: 0.26, x: -0.35, y: 0.37 },
      { at: 0.57, x: 1.05, y: -0.85 },
      { at: 0.78, x: 0.65 },
    ],
    { x: 20.6, y: 20.3, radius: 8.5 }
  ),
  "ping-pong": deform(
    ({ x, y, width, height, closed }) =>
      closed && x > 15 && y > 15 && width < 7 && height < 7,
    [
      { at: 0.25, scaleY: 0.78, origin: [20, 22] },
      { at: 0.52, x: -0.95, y: -2.5, scaleY: 1.055, origin: [20, 22] },
      { at: 0.78, x: -0.45, y: -0.6 },
    ]
  ),
  podium: deform(
    ({ width, height }) => width > 12 && height > 8,
    [
      { at: 0.42, y: -1.3 },
      { at: 0.66, y: 0.43 },
    ],
    { x: 12, y: 7, radius: 9 }
  ),
  "podium-1": podiumMark(0.37),
  "podium-2": podiumMark(0.45),
  "podium-3": podiumMark(0.53),
  ski: deform(
    ({ width, y }) => y >= 16 && width > 12,
    [
      { at: 0.29, x: -0.65, y: 0.32 },
      { at: 0.57, x: 1.35, y: -1.15 },
      { at: 0.77, x: 0.5, y: -0.36 },
    ],
    { x: 20, y: 17, radius: 10 }
  ),
  snorkel: deform(
    ({ x, width, height, stroke }) =>
      stroke && x >= 8 && width < 14 && height > 12,
    [
      { at: 0.32, x: -0.65, y: 0.85 },
      { at: 0.61, x: 0.65, y: -0.55 },
    ],
    { x: 22, y: 5, radius: 8 }
  ),
  "soccer-ball": rolling(12),
  "sports-court": deform(
    ({ cx, cy, width, height, closed }) =>
      closed &&
      Math.abs(cx - 12) < 2 &&
      Math.abs(cy - 12) < 2 &&
      width < 7 &&
      height < 7,
    [
      { at: 0.28, x: -1.55, scaleX: 0.83 },
      { at: 0.62, x: 1.85 },
      { at: 0.8, x: 0.78 },
    ]
  ),
  sprint(drawing) {
    const legs = drawing.filter(
      ({ y, height, width, closed }) => !closed && y + height > 16 && width < 10
    )
    return legs.flatMap((leg) => {
      const back = leg.cx < 8
      return track(
        [leg],
        [
          { at: 0.29, x: back ? -1.3 : 1, y: -0.6 },
          { at: 0.57, x: back ? 0.85 : -1.3, y: -0.45 },
          { at: 0.77, x: back ? -0.42 : 0.36 },
        ],
        { x: back ? leg.x : leg.cx, y: leg.y + leg.height, radius: 7.5 }
      )
    })
  },
  sword: swordDetail,
  swords: swordDetail,
  target: deform(
    ({ closed, width, height, cx, cy }) =>
      closed && width < 5 && height < 5 && Math.hypot(cx - 12, cy - 12) < 1.5,
    [
      { at: 0.36, scaleX: 1.5, scaleY: 1.5 },
      { at: 0.64, scaleX: 0.9, scaleY: 0.9 },
    ]
  ),
  "tennis-ball": rolling(18),
  trophy(drawing) {
    return drawing
      .filter(
        ({ x, width, height }) =>
          width <= 6 && height > 3 && (x + width <= 7 || x >= 17)
      )
      .flatMap((handle) =>
        track(
          [handle],
          [
            { at: 0.39, x: handle.cx < 12 ? -0.7 : 0.7, y: -0.6 },
            { at: 0.68, x: handle.cx < 12 ? 0.29 : -0.29, y: 0.31 },
          ],
          { x: handle.cx < 12 ? 2 : 22, y: handle.cy, radius: 7.5 }
        )
      )
  },
  "waves-ladder": deform(({ width, y }) => width > 14 && y >= 16, flutter, {
    x: 16,
    y: 19,
    radius: 18,
  }),
  whistle: deform(
    ({ closed, width, height, cy, cx }) =>
      closed && width < 8 && height < 8 && cx < 12 && cy > 8,
    [
      { at: 0.29, scaleX: 1.26, scaleY: 1.26 },
      { at: 0.51, scaleX: 0.88, scaleY: 0.88 },
      { at: 0.73, scaleX: 1.13, scaleY: 1.13 },
    ]
  ),
}

function podiumMark(at: number) {
  return deform(
    ({ y, height, stroke }) => stroke && y < 5 && height < 8,
    [
      { at, y: -0.8, scaleY: 1.08 },
      { at: 0.77, y: 0.25 },
    ]
  )
}

function swordDetail(drawing: readonly PathPart[]) {
  return track(
    drawing.filter(
      (part) =>
        outline(part) &&
        part.width > 5 &&
        part.width < 9 &&
        part.height > 5 &&
        part.height < 9 &&
        part.y > 12
    ),
    [{ at: 0.44, scaleX: 0.83, scaleY: 0.83 }]
  )
}
