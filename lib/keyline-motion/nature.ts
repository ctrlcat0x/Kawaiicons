import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

type Drawing = readonly PathPart[]

function move(
  parts: Drawing,
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion[] {
  return parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
}

function swayTop(drawing: Drawing, height = 6, radius = 13, amplitude = 2.1) {
  return move(
    drawing,
    [
      { at: 0.24, x: -amplitude * 0.66 },
      { at: 0.54, x: amplitude },
      { at: 0.76, x: -amplitude * 0.38 },
    ],
    { x: 12, y: height, radius }
  )
}

function drop(drawing: Drawing) {
  return move(drawing, [
    { at: 0.19, y: -0.8, scaleX: 0.92, scaleY: 1.1, origin: [12, 12] },
    { at: 0.48, y: 0.85, scaleX: 1.09, scaleY: 0.88, origin: [12, 19] },
    { at: 0.72, y: -0.16, scaleX: 0.97, scaleY: 1.045, origin: [12, 19] },
  ])
}

function flicker(
  drawing: Drawing,
  center: readonly [number, number],
  radius: number
) {
  return move(
    drawing,
    [
      { at: 0.23, x: -1.35, y: -0.55 },
      { at: 0.47, x: 1.5, y: 0.22 },
      { at: 0.71, x: -0.55, y: -0.4 },
    ],
    { x: center[0], y: center[1], radius }
  )
}

function feather(drawing: Drawing) {
  return move(
    drawing,
    [
      { at: 0.24, rotate: -7.5, origin: [4, 20] },
      { at: 0.54, rotate: 6.4, origin: [4, 20] },
      { at: 0.76, rotate: -2.3, origin: [4, 20] },
    ],
    { x: 17, y: 5, radius: 22 }
  )
}

function swell(drawing: Drawing) {
  return [...drawing]
    .sort((a, b) => a.y - b.y)
    .flatMap((part, index) => {
      const beat = index * 0.12
      return move(
        [part],
        [
          {
            at: 0.21 + beat,
            y: 0.43,
            scaleY: 0.88,
            origin: [part.cx, part.cy],
          },
          {
            at: 0.5 + beat,
            y: -0.65,
            scaleY: 1.22,
            origin: [part.cx, part.cy],
          },
          {
            at: 0.76 + beat,
            y: 0.17,
            scaleY: 0.95,
            origin: [part.cx, part.cy],
          },
        ]
      )
    })
}

export const natureMotions: MotionSet = {
  bee: (d) => {
    const wings = d.filter(
      (p) => p.y >= 5.5 && p.y <= 9.2 && p.height <= 13 && p.width >= 7
    )
    return wings.flatMap((wing) => {
      const side = wing.cx < 12 ? -1 : 1
      const center: readonly [number, number] = [12, wing.y + 1]
      if (wing.width >= 15) {
        // The tinted treatment fuses the wings. Hinge around their common root.
        return move(
          [wing],
          [
            { at: 0.16, scaleY: 0.7, origin: center },
            { at: 0.38, scaleY: 1.04, origin: center },
            { at: 0.59, scaleY: 0.77, origin: center },
            { at: 0.8, scaleY: 1.025, origin: center },
          ]
        )
      }
      return move(
        [wing],
        [
          { at: 0.16, rotate: -16 * side, origin: center },
          { at: 0.38, rotate: 5 * side, origin: center },
          { at: 0.58, rotate: -12 * side, origin: center },
          { at: 0.77, rotate: 3 * side, origin: center },
        ]
      )
    })
  },
  bird: (d) =>
    move(
      d.filter(
        (p) => p.cx < 12 && p.y >= 6 && p.y < 10 && p.height >= 7 && p.width < 9
      ),
      [
        { at: 0.18, rotate: -12, origin: [10.4, 12] },
        { at: 0.49, rotate: 9, origin: [10.4, 12] },
        { at: 0.73, rotate: -4, origin: [10.4, 12] },
      ]
    ),
  clover(d) {
    if (d.length === 1) return swayTop(d, 6, 16, 2)
    return d.flatMap((leaf) =>
      move(
        [leaf],
        [
          { at: 0.23, rotate: -5, origin: [12, 12] },
          { at: 0.52, rotate: 7, origin: [12, 12] },
          { at: 0.76, rotate: -3, origin: [12, 12] },
        ],
        { x: leaf.cx, y: leaf.cy, radius: 10 }
      )
    )
  },
  droplet: drop,
  "droplet-half": (d) =>
    move(
      d.filter((p) => p.width < 7.1),
      [
        { at: 0.26, scaleX: 0.83, x: 0.42, origin: [12, 12] },
        { at: 0.55, scaleX: 1.045, x: -0.25, origin: [12, 12] },
      ]
    ),
  "droplet-off": (d) =>
    move(
      d.filter((p) => p.width >= 20 && p.height >= 20),
      [
        { at: 0.23, scaleX: 0.91, scaleY: 0.91, origin: [12, 12] },
        { at: 0.51, scaleX: 1.035, scaleY: 1.035, origin: [12, 12] },
      ]
    ),
  droplets: (d) =>
    d.flatMap((part) => {
      const beat = part.cx < 10 ? 0 : 0.11
      return move(
        [part],
        [
          { at: 0.22 + beat, y: -0.8, scaleY: 1.06 },
          { at: 0.53 + beat, y: 0.68, scaleY: 0.94 },
          { at: 0.74 + beat, y: -0.13 },
        ]
      )
    }),
  feather,
  "feather-2": feather,
  fish: (d) =>
    move(
      d,
      [
        { at: 0.22, y: -1.75, scaleX: 0.95, origin: [10, 14] },
        { at: 0.49, y: 2.05, scaleX: 0.94, origin: [10, 14] },
        { at: 0.72, y: -1.1 },
      ],
      { x: 3, y: 14, radius: 11 }
    ),
  flame: (d) => flicker(d, [12, 3], 18),
  flower: (d) =>
    move(
      d.filter((p) => p.width > 10),
      [
        { at: 0.23, scaleX: 0.9, scaleY: 0.93, origin: [12, 12] },
        { at: 0.56, scaleX: 1.07, scaleY: 1.045, origin: [12, 12] },
      ]
    ),
  leaf: (d) =>
    move(
      d,
      [
        { at: 0.22, x: -1.4, y: 0.4 },
        { at: 0.55, x: 1.65, y: -0.6 },
        { at: 0.76, x: -0.55 },
      ],
      { x: 21, y: 3, radius: 21 }
    ),
  lotus: (d) =>
    d
      .filter((part) => part.width < 10 && Math.abs(part.cx - 12) > 2)
      .flatMap((petal) =>
        move(
          [petal],
          [
            { at: 0.26, rotate: petal.cx < 12 ? 6.5 : -6.5, origin: [12, 19] },
            { at: 0.59, rotate: petal.cx < 12 ? -5 : 5, origin: [12, 19] },
          ]
        )
      ),
  "mountain-snow": (d) =>
    move(
      d.filter((p) => p.width < 9),
      [
        { at: 0.26, y: -0.45, scaleY: 1.04, origin: [14, 5] },
        { at: 0.5, y: 0.49, scaleY: 0.97, origin: [14, 5] },
      ]
    ),
  mushroom: (d) =>
    move(
      d.filter(
        (p) =>
          (p.y < 7.5 && p.width >= 10) ||
          (p.y >= 5.4 && p.y < 9 && p.width <= 3.1)
      ),
      [
        { at: 0.25, scaleY: 0.86, origin: [12, 13] },
        { at: 0.59, scaleY: 1.07, origin: [12, 13] },
      ],
      { x: 12, y: 3, radius: 20 }
    ),
  "plant-pot": (d) => swayTop(d, 4, 9.5, 1.85),
  recycle: (d) =>
    move(d, [
      { at: 0.19, rotate: -9, origin: [12, 12] },
      { at: 0.65, rotate: 31, origin: [12, 12] },
      { at: 0.82, rotate: 18, origin: [12, 12] },
    ]),
  shamrock: (d) => swayTop(d, 6, 13, 2.3),
  solar: (d) =>
    d
      .filter((p) => p.y < 11 && p.width < 5 && p.height < 5)
      .flatMap((ray) =>
        move(
          [ray],
          [
            { at: 0.22, scaleX: 0.85, scaleY: 0.85 },
            { at: 0.52, x: (ray.cx - 12) * 0.12, y: (ray.cy - 10) * 0.15 },
            { at: 0.73, x: (ray.cx - 12) * -0.02, y: (ray.cy - 10) * -0.02 },
          ]
        )
      ),
  "solar-panel": (d) =>
    move(
      d,
      [
        { at: 0.22, scaleY: 0.84, origin: [12, 14.5] },
        { at: 0.56, scaleY: 1.1, origin: [12, 14.5] },
      ],
      { x: 12, y: 6, radius: 13 }
    ),
  sprout: (d) =>
    move(
      d,
      [
        { at: 0.2, scaleX: 0.83, origin: [12, 11] },
        { at: 0.54, scaleX: 1.13, y: -0.62, origin: [12, 11] },
        { at: 0.76, scaleX: 0.96, origin: [12, 11] },
      ],
      { x: 12, y: 5, radius: 12 }
    ),
  "tree-deciduous": (d) => swayTop(d, 5, 16, 1.65),
  "tree-palm": (d) => swayTop(d, 4, 17, 2.5),
  "tree-pine": (d) => swayTop(d, 4, 16, 1.6),
  "tree-pine-flame": (d) => flicker(d, [18, 12], 9.5),
  tulip: (d) =>
    move(
      d,
      [
        { at: 0.21, scaleX: 0.85, x: -0.44, origin: [12, 12] },
        { at: 0.54, scaleX: 1.09, x: 0.68, origin: [12, 12] },
      ],
      { x: 12, y: 4, radius: 12 }
    ),
  volcano: (d) =>
    move(
      d.filter((p) => p.y <= 2.5),
      [
        { at: 0.23, y: 0.68, scaleY: 0.91, origin: [12, 10] },
        { at: 0.54, y: -1.17, scaleX: 1.09, scaleY: 1.08, origin: [12, 10] },
        { at: 0.77, y: 0.24, origin: [12, 10] },
      ]
    ),
  waves: swell,
  "waves-2": swell,
  "wind-turbine": (d) => {
    const blades = d.filter(
      (p) =>
        p.y < 13 &&
        p.height < 9 &&
        !p.closed &&
        (p.cx < 10 || p.cx > 14 || p.y < 3)
    )
    return move(blades, [
      { at: 0.19, rotate: -7, origin: [12, 9.5] },
      { at: 0.56, rotate: 19, origin: [12, 9.5] },
      { at: 0.79, rotate: 9, origin: [12, 9.5] },
    ])
  },
  wreath: (d) =>
    d
      .filter((p) => p.cy < 13)
      .flatMap((leaf) =>
        move(
          [leaf],
          [
            {
              at: 0.22,
              rotate: leaf.cx < 12 ? -6 : 6,
              origin: [leaf.cx, leaf.y + leaf.height],
            },
            {
              at: 0.56,
              rotate: leaf.cx < 12 ? 4 : -4,
              origin: [leaf.cx, leaf.y + leaf.height],
            },
          ]
        )
      ),
}
