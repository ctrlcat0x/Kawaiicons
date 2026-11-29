import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

function track(
  parts: readonly PathPart[],
  poses: Pose[],
  region?: PartMotion["region"]
): PartMotion[] {
  return parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
}

const dateCenter = [17, 17] as const
const historyCenter = [18, 18] as const

function badge(drawing: readonly PathPart[]) {
  return drawing.filter(
    ({ x, y, width, height }) =>
      x >= 10.8 && y >= 10.8 && width <= 12 && height <= 12
  )
}

function header(drawing: readonly PathPart[]): PartMotion[] {
  const bar = drawing.filter(
    ({ width, height, y, cy }) =>
      width > 3 && height < 2.7 && y > 8 && cy < 12.5
  )
  if (bar.length)
    return track(bar, [
      { at: 0.25, y: 0.65, scaleY: 0.75 },
      { at: 0.54, y: -0.8, scaleY: 1.06 },
    ])
  return track(
    drawing.filter((part) => part.width > 7),
    [{ at: 0.49, y: -1.05 }],
    { x: 11, y: 11, radius: 8 }
  )
}

const arrow = (x: number, y: number) => (drawing: readonly PathPart[]) => {
  const pieces = badge(drawing)
  return pieces.length
    ? track(pieces, [
        { at: 0.23, x: -x * 0.45, y: -y * 0.45 },
        { at: 0.56, x: x * 1.05, y: y * 1.05 },
      ])
    : header(drawing)
}

const badgePose =
  (poses: Pose[], region?: PartMotion["region"]) =>
  (drawing: readonly PathPart[]) => {
    const pieces = badge(drawing)
    return pieces.length ? track(pieces, poses, region) : header(drawing)
  }

const accent = (
  center: readonly [number, number] = dateCenter,
  scale = 1.12
): Pose[] => [
  { at: 0.28, scaleX: 0.88, scaleY: 0.88, origin: center },
  { at: 0.57, scaleX: scale, scaleY: scale, origin: center },
]

function tick(
  drawing: readonly PathPart[],
  fallback: "rewind" | "clock" = "clock"
) {
  const hands = drawing.filter(({ x, y, cx, cy, width, height }) =>
    fallback === "rewind"
      ? x > 5.6 && y > 4.7 && cy < 12.8 && cx < 16 && width < 8 && height < 8
      : x > 14.2 && y > 13.3 && width < 5.8 && height < 5.8
  )
  const origin = fallback === "rewind" ? ([12, 12] as const) : dateCenter
  const poses: Pose[] = [
    { at: 0.24, rotate: fallback === "rewind" ? 4 : -4, origin },
    { at: 0.58, rotate: fallback === "rewind" ? -27 : 29, origin },
  ]
  if (hands.length) return track(hands, poses)
  const dial = fallback === "rewind" ? drawing : badge(drawing)
  return dial.length
    ? track(dial, poses, { x: origin[0], y: origin[1] - 1.5, radius: 4.5 })
    : header(drawing)
}

const history =
  (kind?: "check" | "cog" | "x") => (drawing: readonly PathPart[]) => {
    const rewind = tick(drawing, "rewind")
    if (!kind) return rewind
    const mark = badge(drawing).filter(({ y }) => y >= 13.2)
    return [
      ...rewind,
      ...track(
        mark,
        kind === "cog"
          ? [
              { at: 0.26, rotate: -5, origin: historyCenter },
              { at: 0.62, rotate: 17, origin: historyCenter },
            ]
          : accent(historyCenter)
      ),
    ]
  }

export const calendarMotions: MotionSet = {
  calendar: header,
  "calendar-alert": badgePose([
    { at: 0.28, y: -0.95, scaleY: 1.11, origin: dateCenter },
    { at: 0.58, y: 0.45 },
  ]),
  "calendar-arrow-down": arrow(0, 1),
  "calendar-arrow-left": arrow(-1, 0),
  "calendar-arrow-right": arrow(1, 0),
  "calendar-arrow-up": arrow(0, -1),
  "calendar-check": badgePose([
    { at: 0.54, y: -0.85, rotate: -7, origin: dateCenter },
  ]),
  "calendar-clock": (drawing) => tick(drawing),
  "calendar-cog": badgePose([
    { at: 0.25, rotate: -5, origin: dateCenter },
    { at: 0.62, rotate: 19, origin: dateCenter },
  ]),
  "calendar-days"(drawing) {
    const dots = drawing.filter(
      ({ cy, width, height }) => cy > 10 && cy < 19 && width < 4 && height < 4
    )
    if (!dots.length) return header(drawing)
    return dots.map((dot) => ({
      parts: [dot.index],
      poses: [
        {
          at: 0.32 + (dot.cx - 7) * 0.029 + (dot.cy - 12) * 0.027,
          scaleX: 1.33,
          scaleY: 1.33,
        },
      ],
    }))
  },
  "calendar-lock": badgePose(
    [
      { at: 0.31, y: -1.0, rotate: -12, origin: [17, 15] },
      { at: 0.61, y: 0.2 },
    ],
    { x: 17, y: 13.2, radius: 4.4 }
  ),
  "calendar-minus": badgePose([
    { at: 0.43, scaleX: 0.72, origin: dateCenter },
    { at: 0.65, scaleX: 1.05, origin: dateCenter },
  ]),
  "calendar-off"(drawing) {
    const slash = drawing.filter(
      ({ closed, width, height }) => !closed && width > 18 && height > 18
    )
    return slash.length
      ? track(slash, [{ at: 0.47, scaleX: 0.87, scaleY: 0.87, origin: [3, 3] }])
      : header(drawing)
  },
  "calendar-pen": badgePose([
    { at: 0.28, x: 0.6, y: -0.6 },
    { at: 0.57, x: -0.9, y: 0.7, rotate: -4, origin: [15, 20] },
  ]),
  "calendar-plus": badgePose(accent()),
  "calendar-question": badgePose([
    { at: 0.42, y: -0.75, rotate: -5, origin: dateCenter },
    { at: 0.66, rotate: 5, origin: dateCenter },
  ]),
  "calendar-search": badgePose([
    { at: 0.32, x: -0.9, y: -0.55 },
    { at: 0.63, x: 0.65, y: 0.2 },
  ]),
  "calendar-star": badgePose([
    { at: 0.26, rotate: -7, origin: dateCenter },
    { at: 0.58, rotate: 9, scaleX: 1.13, scaleY: 1.13, origin: dateCenter },
  ]),
  "calendar-user": badgePose(
    [{ at: 0.54, y: -0.85, scaleY: 1.12, origin: [17, 21] }],
    { x: 17, y: 14, radius: 5 }
  ),
  "calendar-x": badgePose([
    { at: 0.42, rotate: -10, origin: dateCenter },
    { at: 0.67, rotate: 7, origin: dateCenter },
  ]),
  "calendar-zap": badgePose([
    { at: 0.25, y: -0.6, scaleY: 0.9, origin: dateCenter },
    { at: 0.46, y: 0.7, scaleY: 1.12, origin: dateCenter },
  ]),
  history: history(),
  "history-check": history("check"),
  "history-cog": history("cog"),
  "history-x": history("x"),
}
