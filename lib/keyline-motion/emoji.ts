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

const eyes = (drawing: readonly PathPart[]) =>
  drawing.filter(
    ({ cx, cy, width, height }) =>
      cx > 5.5 &&
      cx < 18.5 &&
      Math.abs(cx - 12) > 1.8 &&
      cy > 7.5 &&
      cy < 13.2 &&
      width < 5.6 &&
      height < 5.6
  )

const mouths = (drawing: readonly PathPart[]) =>
  drawing.filter(
    ({ cx, cy, width, height }) =>
      Math.abs(cx - 12) < 2.6 &&
      cy > 14.1 &&
      cy < 19 &&
      width > 2 &&
      width < 13.5 &&
      height < 8.6
  )

function pairedEyes(
  drawing: readonly PathPart[],
  motion: (side: number) => readonly Pose[]
) {
  return eyes(drawing).flatMap((eye) =>
    track([eye], motion(eye.cx < 12 ? -1 : 1))
  )
}

function reactionEyes(drawing: readonly PathPart[], stars: boolean) {
  return [-1, 1].flatMap((side) => {
    const shapes = drawing.filter(
      ({ cx, cy, width, height }) =>
        Math.sign(cx - 12) === side &&
        Math.abs(cx - 12) > 3.8 &&
        cy >= 6.5 &&
        cy < 13 &&
        width >= 6 &&
        width < 12 &&
        height >= 4
    )
    if (!shapes.length) return []
    // Use the same center for the tint and outline of each heart or star.
    const main = [...shapes].sort((a, b) => b.width - a.width)[0]
    const origin = [main.cx, main.cy] as const
    return track(shapes, [
      { at: 0.24, x: -side * 0.3, scaleX: 0.86, scaleY: 0.86, origin },
      {
        at: 0.51,
        x: -side * 0.34,
        y: -0.45,
        rotate: stars ? side * 12 : -side * 6,
        scaleX: 1.045,
        scaleY: 1.045,
        origin,
      },
      { at: 0.72, rotate: stars ? -side * 4 : side * 2, origin },
    ])
  })
}

const laugh = (drawing: readonly PathPart[]) =>
  track(mouths(drawing), [
    { at: 0.2, scaleY: 1.19, y: 0.32, origin: [12, 14] },
    { at: 0.42, scaleY: 0.81, y: 0.12, origin: [12, 14] },
    { at: 0.64, scaleY: 1.14, y: 0.22, origin: [12, 14] },
    { at: 0.81, scaleY: 0.94, origin: [12, 14] },
  ])

const smile = (drawing: readonly PathPart[]) =>
  track(mouths(drawing), [
    { at: 0.25, scaleX: 0.96, scaleY: 0.84, origin: [12, 15] },
    { at: 0.57, scaleX: 1.13, scaleY: 1.22, origin: [12, 15] },
  ])

function tears(drawing: readonly PathPart[], rolling: boolean) {
  const droplets = drawing.filter(
    ({ cx, cy, width, height }) =>
      Math.abs(cx - 12) > 5.6 &&
      cy > 16.6 &&
      width < 8 &&
      height > 3 &&
      height < 9
  )
  return [-1, 1].flatMap((side) =>
    track(
      droplets.filter(({ cx }) => Math.sign(cx - 12) === side),
      [
        { at: 0.24, y: -0.7, x: -side * 0.25 },
        {
          at: rolling || side === -1 ? 0.6 : 0.69,
          y: 0.48,
          x: -side * 0.66,
          scaleY: 1.1,
          origin: [12 + side * 8, 20],
        },
      ]
    )
  )
}

export const emojiMotions: MotionSet = {
  alien(drawing) {
    const pupils = drawing.filter(
      ({ cx, cy, width, height }) =>
        Math.abs(cx - 12) > 2 && cy > 9 && cy < 15 && width < 7 && height < 7
    )
    return track(pupils, [
      { at: 0.28, x: -0.92, y: -0.32 },
      { at: 0.57, x: 0.86, y: 0.26, scaleY: 0.87 },
      { at: 0.78, x: 0.34 },
    ])
  },
  "face-angry": (d) => [
    ...pairedEyes(d, (side) => [
      { at: 0.36, x: -side * 0.67, y: 0.63, rotate: -side * 12 },
      { at: 0.72, x: -side * 0.21, y: 0.2 },
    ]),
    ...track(mouths(d), [{ at: 0.53, scaleY: 1.32, y: 0.34 }]),
  ],
  "face-expressionless": (d) =>
    pairedEyes(d, () => [
      { at: 0.38, x: 1.04 },
      { at: 0.68, x: 0.56 },
    ]),
  "face-frown": (d) => [
    ...track(eyes(d), [{ at: 0.43, y: 0.72, scaleY: 0.73 }]),
    ...track(mouths(d), [
      { at: 0.56, scaleY: 1.36, scaleX: 0.84, y: 0.55, origin: [12, 16] },
    ]),
  ],
  "face-frustrated": (d) => [
    ...pairedEyes(d, (side) => [
      { at: 0.34, x: -side * 0.71, scaleY: 0.63 },
      { at: 0.64, x: side * 0.28, scaleY: 0.88 },
    ]),
    ...track(mouths(d), [
      { at: 0.46, scaleX: 0.77, rotate: -8, y: 0.42 },
      { at: 0.7, rotate: 4 },
    ]),
  ],
  "face-heart-eyes": (d) => [...reactionEyes(d, false), ...smile(d)],
  "face-kiss": (d) => [
    ...track(mouths(d), [
      { at: 0.28, x: 0.69, scaleX: 0.68, scaleY: 1.21 },
      { at: 0.56, x: 0.34 },
    ]),
    ...track(
      d.filter(({ cx, cy, width }) => cx > 15.3 && cy > 15.5 && width < 11),
      [
        { at: 0.28, x: -0.55, scaleX: 0.86, scaleY: 0.86, origin: [18.5, 19] },
        { at: 0.58, y: -1.35, x: 0.22, rotate: -7, origin: [18.5, 19] },
        { at: 0.79, y: -0.42, rotate: 3, origin: [18.5, 19] },
      ]
    ),
  ],
  "face-laugh": laugh,
  "face-neutral": (d) =>
    pairedEyes(d, () => [
      { at: 0.4, scaleY: 0.19, y: 0.3 },
      { at: 0.56, scaleY: 1.12, y: -0.17 },
    ]),
  "face-rofl": (d) => [...laugh(d), ...tears(d, true)],
  "face-smile": smile,
  "face-smile-plus": (d) => [
    ...smile(d),
    ...track(
      d.filter(
        ({ cx, cy, width, height }) =>
          cx > 16 && cy < 7 && width < 9 && height < 9
      ),
      [
        { at: 0.31, scaleX: 0.78, scaleY: 0.78, origin: [19, 5] },
        { at: 0.6, scaleX: 1.12, scaleY: 1.12, origin: [19, 5] },
      ]
    ),
  ],
  "face-squint": (d) => [
    ...pairedEyes(d, (side) => [
      { at: 0.38, x: -side * 0.57, scaleY: 0.68 },
      { at: 0.62, x: side * 0.24 },
    ]),
    ...track(mouths(d), [{ at: 0.5, scaleX: 1.09, scaleY: 0.86 }]),
  ],
  "face-star-eyes": (d) => [...reactionEyes(d, true), ...smile(d)],
  "face-sunglasses": (d) => [
    ...track(
      d.filter(
        ({ cy, height, width }) =>
          cy >= 7.5 && cy < 13 && width < 23 && height < 8
      ),
      [
        { at: 0.28, y: 0.96, rotate: 3, origin: [12, 9] },
        { at: 0.57, y: -0.42, rotate: -2, origin: [12, 9] },
        { at: 0.76, y: 0.14, origin: [12, 9] },
      ]
    ),
    ...smile(d),
  ],
  "face-tears-joy": (d) => [...laugh(d), ...tears(d, false)],
  "face-tongue": (d) => [
    ...track(
      mouths(d),
      [
        { at: 0.36, y: 1.45, x: 0.62, origin: [12, 13.4] },
        { at: 0.64, y: 1.02, x: -0.53, origin: [12, 13.4] },
        { at: 0.81, y: 0.34, origin: [12, 13.4] },
      ],
      { x: 12, y: 18.3, radius: 5.8 }
    ),
    ...pairedEyes(d, (side) =>
      side === -1
        ? [
            { at: 0.42, scaleY: 0.4 },
            { at: 0.58, scaleY: 1.12 },
          ]
        : [{ at: 0.46, y: -0.24 }]
    ),
  ],
}
