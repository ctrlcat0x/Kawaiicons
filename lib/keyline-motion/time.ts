import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

function track(
  parts: readonly PathPart[],
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion[] {
  return parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
}

const dial: readonly [number, number] = [12, 12]
const stopwatchDial: readonly [number, number] = [12, 14]

function handSweep(
  parts: readonly PathPart[],
  origin: readonly [number, number],
  angle: number
) {
  return track(parts, [
    { at: 0.21, rotate: -2, origin },
    { at: 0.4, rotate: angle * 0.54, origin },
    { at: 0.51, rotate: angle * 0.59, origin },
    { at: 0.66, rotate: angle, origin },
    { at: 0.8, rotate: angle * 0.45, origin },
  ])
}

const clockHands = (part: PathPart) =>
  part.x >= 5.5 &&
  part.x + part.width <= 18.5 &&
  part.y >= 4.5 &&
  part.y < 8 &&
  part.y + part.height <= 18.5

type ClockBadge =
  "up" | "down" | "left" | "right" | "check" | "plus" | "minus" | "x" | "zap"

const badgeMotion: Record<ClockBadge, readonly Pose[]> = {
  up: [
    { at: 0.24, y: 0.5 },
    { at: 0.53, y: -1.2 },
  ],
  down: [
    { at: 0.24, y: -0.8 },
    { at: 0.53, y: 0.65 },
  ],
  left: [
    { at: 0.24, x: 0.5 },
    { at: 0.53, x: -1.2 },
  ],
  right: [
    { at: 0.24, x: -0.8 },
    { at: 0.53, x: 0.65 },
  ],
  check: [
    { at: 0.24, y: 0.4 },
    { at: 0.55, y: -1.0, rotate: -8, origin: [19, 19] },
  ],
  plus: [
    { at: 0.25, x: -0.5, y: 0.3 },
    { at: 0.58, x: 0.55, y: -0.8 },
  ],
  minus: [
    { at: 0.33, scaleX: 0.64, origin: [19, 19] },
    { at: 0.62, scaleX: 1.06, origin: [19, 19] },
  ],
  x: [
    { at: 0.28, rotate: -12, origin: [19, 19] },
    { at: 0.54, rotate: 8, origin: [19, 19] },
  ],
  zap: [
    { at: 0.3, y: -1.0 },
    { at: 0.44, y: 0.35 },
    { at: 0.62, y: -0.75 },
  ],
}

const clock = (badge?: ClockBadge) => (drawing: readonly PathPart[]) => {
  const hands = track(
    drawing.filter(clockHands),
    [
      { at: 0.24, rotate: -4, origin: dial },
      { at: 0.55, rotate: badge ? 28 : 43, origin: dial },
      { at: 0.78, rotate: 16, origin: dial },
    ],
    { x: 12, y: 5.6, radius: 7 }
  )
  if (!badge) return hands
  return [
    ...hands,
    ...track(
      drawing.filter((part) => part.x >= 14.5 && part.y >= 14.5),
      badgeMotion[badge]
    ),
  ]
}

function alarm(drawing: readonly PathPart[]) {
  const bells = drawing.filter(
    (part) => part.y <= 3 && part.height < 5 && part.width > 2 && part.width < 7
  )
  return bells.flatMap((part) => {
    const side = part.cx < 12 ? -1 : 1
    const pivot: readonly [number, number] = [
      side === -1 ? part.x + part.width : part.x,
      part.y + part.height,
    ]
    return track(
      [part],
      [
        { at: 0.19, rotate: 13 * side, y: -0.48, origin: pivot },
        { at: 0.35, rotate: -7 * side, origin: pivot },
        { at: 0.53, rotate: 10 * side, y: -0.38, origin: pivot },
        { at: 0.74, rotate: -4 * side, origin: pivot },
      ]
    )
  })
}

function glassWaist(drawing: readonly PathPart[]) {
  const walls = drawing.filter(
    ({ height, cy, tint }) => !tint && height > 9 && Math.abs(cy - 12) < 2
  )
  return track(
    walls,
    [
      { at: 0.34, scaleX: 0.7, y: 0.4, origin: dial },
      { at: 0.62, scaleX: 1.2, origin: dial },
    ],
    { x: 12, y: 12, radius: 5.5 }
  )
}

const sand =
  (stage: "start" | "half" | "end") => (drawing: readonly PathPart[]) => {
    const outlined = drawing.filter(
      (part) =>
        part.stroke &&
        part.width >= 8 &&
        part.height < 0.1 &&
        part.y > 3 &&
        part.y < 21
    )
    if (outlined.length) {
      return outlined.flatMap((part) =>
        track(
          [part],
          [
            {
              at: 0.54,
              y: part.cy < 12 ? 1.2 : -0.85,
              scaleX: 0.81,
              origin: [12, part.cy],
            },
            { at: 0.77, scaleX: 0.99, origin: [12, part.cy] },
          ]
        )
      )
    }
    const shaded = drawing.some((part) => part.tint && part.height > 20)
    const chambers = drawing.filter(
      (part) => part.fill && part.width >= 8 && part.height < 10
    )
    return chambers.flatMap((part) => {
      const upper = part.cy < 12
      if (
        !shaded &&
        ((stage === "start" && !upper) || (stage === "end" && upper))
      )
        return []
      if (shaded && part.width > 15 && !upper) {
        // The lower sand and foot share a contour in the sharp duotone drawing.
        return track([part], [{ at: 0.56, y: -1.7 }], {
          x: 12,
          y: 17,
          radius: 9,
        })
      }
      const origin: readonly [number, number] = [
        12,
        shaded ? (upper ? 11.5 : part.y + part.height) : part.y,
      ]
      return track(
        [part],
        [
          {
            at: 0.54,
            scaleY: shaded ? (upper ? 0.61 : 1.18) : upper ? 1.37 : 0.72,
            scaleX: 0.84,
            origin,
          },
          { at: 0.78, scaleX: 1, scaleY: 1.02, origin },
        ]
      )
    })
  }

const timer =
  (mode: "normal" | "fast" | "reset") => (drawing: readonly PathPart[]) => {
    const hands = drawing.filter(
      (part) =>
        Math.abs(part.cx - 12) < 1.2 &&
        part.width < 3 &&
        part.y >= 8.8 &&
        part.y < 11 &&
        part.height < 8
    )
    const crown = drawing.filter(
      (part) =>
        part.y >= 1 &&
        part.y <= 2.1 &&
        Math.abs(part.cx - 12) < 0.5 &&
        part.height < 0.2
    )
    const stem = drawing.filter(
      (part) =>
        part.y <= 2.1 &&
        Math.abs(part.cx - 12) < 0.5 &&
        part.width < 0.2 &&
        part.height >= 3
    )
    const action = [
      ...handSweep(
        hands,
        stopwatchDial,
        mode === "reset" ? -48 : mode === "fast" ? 83 : 43
      ),
      ...track(crown, [
        { at: 0.25, y: 0.85 },
        { at: 0.46, y: -0.18 },
      ]),
      ...track(stem, [
        { at: 0.25, scaleY: 0.78, origin: [12, 6] },
        { at: 0.46, scaleY: 1.045, origin: [12, 6] },
      ]),
    ]
    if (mode === "fast") {
      const streaks = drawing.filter(
        (part) =>
          part.x < 5 &&
          part.width < 8 &&
          part.height < 0.2 &&
          part.y > 10 &&
          part.y < 17
      )
      action.push(
        ...streaks.flatMap((part) =>
          track(
            [part],
            [{ at: 0.5, scaleX: 1.28, origin: [part.x + part.width, part.y] }]
          )
        )
      )
    } else if (mode === "reset") {
      const resetArrow = drawing.filter(
        (part) =>
          part.x < 5 &&
          part.x + part.width < 8 &&
          part.y > 15 &&
          part.height < 6
      )
      const ring = drawing.filter((part) => part.width > 15 && part.height > 14)
      action.push(
        ...track(
          [...ring, ...resetArrow],
          [
            { at: 0.3, rotate: -9, origin: stopwatchDial },
            { at: 0.57, rotate: 3, origin: stopwatchDial },
          ]
        )
      )
    }
    return action
  }

export const timeMotions: MotionSet = {
  "alarm-clock": alarm,
  "alarm-clock-check": alarm,
  "alarm-clock-minus": alarm,
  "alarm-clock-plus": alarm,
  "alarm-clock-x": alarm,
  clock: clock(),
  "clock-1": clock(),
  "clock-2": clock(),
  "clock-3": clock(),
  "clock-4": clock(),
  "clock-5": clock(),
  "clock-6": clock(),
  "clock-7": clock(),
  "clock-8": clock(),
  "clock-9": clock(),
  "clock-10": clock(),
  "clock-11": clock(),
  "clock-12": clock(),
  "clock-arrow-down": clock("down"),
  "clock-arrow-left": clock("left"),
  "clock-arrow-right": clock("right"),
  "clock-arrow-up": clock("up"),
  "clock-check": clock("check"),
  "clock-minus": clock("minus"),
  "clock-plus": clock("plus"),
  "clock-x": clock("x"),
  "clock-zap": clock("zap"),
  hourglass: glassWaist,
  "hourglass-end": sand("end"),
  "hourglass-half": sand("half"),
  "hourglass-start": sand("start"),
  timer: timer("normal"),
  "timer-fast": timer("fast"),
  "timer-reset": timer("reset"),
}
