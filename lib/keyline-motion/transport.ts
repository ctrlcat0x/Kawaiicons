import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

type Region = NonNullable<PartMotion["region"]>
const animate = (
  parts: readonly PathPart[],
  poses: Pose[],
  region?: Region
): PartMotion[] =>
  parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
const isSlash = (part: PathPart) =>
  part.stroke && !part.closed && part.width > 17 && part.height > 17
const local =
  (region: Region, poses: Pose[], excludeSlash = false) =>
  (drawing: readonly PathPart[]) =>
    animate(
      excludeSlash ? drawing.filter((part) => !isSlash(part)) : drawing,
      poses,
      region
    )

const lowMotion: Pose[] = [
  { at: 0.27, scaleY: 0.9, scaleX: 1.045, y: 0.45 },
  { at: 0.59, scaleY: 1.08, scaleX: 0.975, y: -0.5 },
]
const damped = local({ x: 12, y: 18, radius: 10 }, lowMotion)
const slow = local(
  { x: 12, y: 18, radius: 9 },
  [{ at: 0.46, y: 0.52, scaleY: 0.96 }],
  true
)
const roll =
  (fast = false) =>
  (drawing: readonly PathPart[]) => {
    const wheels = drawing.filter(
      ({ closed, cy, width, height }) =>
        closed &&
        cy > 14.6 &&
        width >= 2 &&
        width < 9 &&
        height >= 2 &&
        height < 9 &&
        Math.abs(height - width) < 2.2
    )
    const streaks = fast
      ? drawing.filter(
          ({ x, cy, width, height }) =>
            x < 8 &&
            cy > 4 &&
            cy < 16 &&
            width > 1.5 &&
            width < 9 &&
            height < 1.25
        )
      : []
    const motion = wheels.length
      ? wheels.flatMap((wheel, i) =>
          animate(
            [wheel],
            [
              { at: 0.26 + i * 0.055, y: 0.35, scaleX: 1.08, scaleY: 0.86 },
              {
                at: 0.53 + i * 0.055,
                y: -0.45,
                scaleX: 0.95,
                scaleY: 1.06,
                rotate: 11,
              },
            ]
          )
        )
      : damped(drawing)
    return [
      ...motion,
      ...streaks.flatMap((streak) =>
        animate(
          [streak],
          [
            {
              at: 0.47,
              x: Math.min(0, Math.max(-0.65, 0.8 - streak.x)),
              scaleX: 1.15,
              origin: [streak.x, streak.cy],
            },
          ]
        )
      ),
    ]
  }

const lamps = (drawing: readonly PathPart[]) => {
  const bulbs = drawing.filter(
    ({ cy, width, height, cx }) =>
      cy >= 11 && cy <= 17 && (cx < 9 || cx > 15) && height < 4 && width < 6
  )
  return bulbs.length
    ? animate(bulbs, [
        { at: 0.31, scaleX: 0.88, scaleY: 0.7 },
        { at: 0.57, scaleX: 1.15, scaleY: 1.15 },
      ])
    : damped(drawing)
}

const badge =
  (poses: Pose[], origin: Region = { x: 18, y: 16.5, radius: 6 }) =>
  (drawing: readonly PathPart[]) => {
    const mark = drawing.filter(
      ({ x, y, width, height }) => x > 11 && y > 9 && width < 12 && height < 11
    )
    return mark.length ? animate(mark, poses) : animate(drawing, poses, origin)
  }

const exhaust =
  (vertical: boolean, fast = false, off = false) =>
  (drawing: readonly PathPart[]) => {
    const flame = drawing.filter((part) => {
      const { cy, cx, width, height } = part
      return (
        cy > 15.5 &&
        (vertical ? Math.abs(cx - 12) < 4.6 : cx < 10) &&
        width < 9 &&
        height < 10 &&
        !isSlash(part)
      )
    })
    const nozzle = vertical
      ? { x: 12, y: 18, radius: 8 }
      : { x: 7, y: 17, radius: 9 }
    const start = { at: 0.3, x: vertical ? 0 : 0.65, y: -0.65, scaleY: 0.86 }
    const burn = {
      at: 0.52,
      x: vertical ? 0 : -0.62,
      y: fast ? 1.2 : 0.75,
      scaleY: 1.17,
    }
    if (off)
      return animate(
        drawing.filter((part) => !isSlash(part)),
        [
          { ...start, scaleY: 1 },
          { at: 0.6, y: 0.3 },
        ],
        nozzle
      )
    return flame.length
      ? animate(flame, [start, burn, { at: 0.74, y: -0.3 }])
      : animate(drawing, [start, burn, { at: 0.74, y: -0.3 }], nozzle)
  }

const flight = (y: number, off = false) =>
  local(
    { x: 17, y: 6, radius: 15 },
    [
      { at: 0.26, y: -y * 0.34, rotate: y > 0 ? -3 : 3, origin: [10, 14] },
      { at: 0.56, y, x: 0.55, rotate: y > 0 ? 7 : -7, origin: [10, 14] },
    ],
    off
  )
const sway = (x: number, y: number, off = false) =>
  local(
    { x, y, radius: 10 },
    [
      { at: 0.29, x: -0.7, rotate: -4, origin: [12, 18] },
      { at: 0.61, x: 1.25, rotate: 5, origin: [12, 18] },
    ],
    off
  )

const fillPulse: Pose[] = [
  { at: 0.33, scaleY: 0.83, y: -0.65 },
  { at: 0.62, scaleY: 1.16, y: 0.58 },
]

export const transportMotions: MotionSet = {
  "baggage-claim"(drawing) {
    const luggage = drawing.filter(
      ({ cy, width, x }) => cy > 8 && cy < 17 && x > 5 && width < 10
    )
    return luggage.length
      ? animate(luggage, [
          { at: 0.24, x: -0.66 },
          { at: 0.58, x: 1.15 },
        ])
      : local({ x: 12, y: 12, radius: 7 }, [{ at: 0.56, x: 1.1 }])(drawing)
  },
  bike: roll(),
  "bike-2": roll(),
  "bike-2-off": slow,
  "bike-fast": roll(true),
  "bike-off": slow,
  bus: roll(),
  "bus-double-decker": roll(),
  "bus-front": lamps,
  "bus-off": slow,
  car: roll(),
  "car-electric": local({ x: 12, y: 5.5, radius: 7 }, [
    { at: 0.24, y: -0.66, scaleY: 0.85, origin: [12, 5.5] },
    { at: 0.49, y: 0.65, scaleY: 1.13, origin: [12, 5.5] },
  ]),
  "car-front": lamps,
  "car-front-off": slow,
  "car-off": slow,
  "car-taxi": roll(),
  "car-taxi-front": lamps,
  "car-taxi-front-off": slow,
  "car-wash"(drawing) {
    const droplets = drawing.filter(
      ({ y, width, height }) => y < 9 && width < 5 && height < 6
    )
    if (!droplets.length) return sway(14, 5)(drawing)
    return droplets.map((drop, i) => ({
      parts: [drop.index],
      poses: [
        { at: 0.22 + (i % 4) * 0.065, y: -0.65 },
        { at: 0.48 + (i % 4) * 0.065, y: 0.85, scaleY: 1.16 },
      ],
    }))
  },
  caravan: roll(),
  construction: local({ x: 12, y: 7, radius: 9 }, [
    { at: 0.35, x: -0.85 },
    { at: 0.64, x: 0.85 },
  ]),
  "ev-charger": local({ x: 20, y: 7, radius: 9 }, [
    { at: 0.27, y: -0.8, x: 0.48 },
    { at: 0.57, y: 0.85, x: -0.38 },
  ]),
  "ev-charger-off": local(
    { x: 20, y: 7, radius: 8 },
    [{ at: 0.53, y: -0.8 }],
    true
  ),
  "fire-truck": roll(),
  fuel: sway(20, 8),
  gearbox: local({ x: 12, y: 5, radius: 7 }, [
    { at: 0.26, y: 0.85, x: -0.45 },
    { at: 0.58, y: 1.2, x: 0.9 },
  ]),
  helicopter(drawing) {
    const blade = drawing.filter(
      ({ cy, width, height }) => cy < 7 && width > 9 && height < 4
    )
    return blade.length
      ? animate(blade, [
          { at: 0.22, scaleX: 0.52, origin: [12, 4] },
          { at: 0.42, scaleX: 0.95, origin: [12, 4] },
          { at: 0.63, scaleX: 0.65, origin: [12, 4] },
        ])
      : sway(12, 5)(drawing)
  },
  "jerry-can": local({ x: 12, y: 8, radius: 8 }, fillPulse),
  moped: roll(),
  plane: flight(-1.18),
  "plane-landing": flight(1.22),
  "plane-off": flight(-0.8, true),
  "plane-takeoff": flight(-1.5),
  rocket: exhaust(false),
  "rocket-fast": exhaust(false, true),
  "rocket-off": exhaust(false, false, true),
  "rocket-vertical": exhaust(true),
  "rocket-vertical-off": exhaust(true, false, true),
  sailboat: sway(14, 7),
  ship: sway(12, 16),
  "ship-off": sway(12, 16, true),
  "ship-wheel": local({ x: 14, y: 6, radius: 10 }, [
    { at: 0.55, rotate: 14, origin: [12, 12] },
  ]),
  "steering-wheel": local({ x: 12, y: 14, radius: 9 }, [
    { at: 0.56, rotate: -15, origin: [12, 12] },
  ]),
  tractor: roll(),
  "traffic-cone": local({ x: 12, y: 7, radius: 9 }, [
    { at: 0.3, x: -0.95 },
    { at: 0.57, x: 0.94, scaleX: 0.94, origin: [12, 17] },
  ]),
  "train-front": lamps,
  "train-front-off": slow,
  "train-front-tunnel": lamps,
  "train-track"(drawing) {
    const sleepers = drawing.filter(
      ({ cy, height, width }) => cy > 4 && cy < 21 && height < 3 && width > 7
    )
    if (!sleepers.length) return damped(drawing)
    return sleepers.map((part, i) => ({
      parts: [part.index],
      poses: [
        {
          at: 0.3 + i * 0.095,
          y: 0.75,
          scaleX: 1.04,
          origin: [part.cx, part.cy],
        },
      ],
    }))
  },
  "tram-front": lamps,
  "tram-front-off": slow,
  truck: roll(),
  "truck-check": badge([{ at: 0.54, y: -0.9, rotate: -6, origin: [17, 14] }]),
  "truck-plus": badge([
    { at: 0.29, scaleX: 0.85, scaleY: 0.85, origin: [17, 14] },
    { at: 0.56, scaleX: 1.15, scaleY: 1.15, origin: [17, 14] },
  ]),
  "truck-x": badge([
    { at: 0.32, rotate: -10, origin: [17, 14] },
    { at: 0.61, rotate: 7, origin: [17, 14] },
  ]),
}
