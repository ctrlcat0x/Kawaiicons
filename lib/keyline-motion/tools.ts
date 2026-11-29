import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

const track = (
  parts: readonly PathPart[],
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion[] =>
  parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []

const moving = (
  drawing: readonly PathPart[],
  pick: (part: PathPart) => boolean,
  poses: readonly Pose[],
  region?: PartMotion["region"]
) => track(drawing.filter(pick), poses, region)

const swing = (
  parts: readonly PathPart[],
  origin: NonNullable<Pose["origin"]>,
  angle: number
) =>
  track(parts, [
    { at: 0.23, rotate: -angle * 0.2, origin },
    { at: 0.52, rotate: angle, origin },
    { at: 0.76, rotate: -angle * 0.16, origin },
  ])

function scissor(horizontal: boolean) {
  return (drawing: readonly PathPart[]): PartMotion[] => {
    const pose: NonNullable<Pose["origin"]> = horizontal
      ? [13.75, 12]
      : [12, 10.25]
    const blade = drawing.filter((part) =>
      horizontal ? part.x > 7 : part.cy < 11.5 || (!part.closed && part.y < 12)
    )
    const long = blade.find(
      (part) =>
        !part.closed && (horizontal ? part.width > 10 : part.height > 10)
    )
    const rings = drawing.filter(
      (part) => part.closed && (horizontal ? part.cx < 9 : part.cy > 14)
    )
    const first = rings.filter((part) =>
      horizontal ? part.cy < 12 : part.cx < 12
    )
    const second = rings.filter((part) => !first.includes(part))
    return [
      ...swing([...first, ...blade.filter((part) => part === long)], pose, -9),
      ...swing([...second, ...blade.filter((part) => part !== long)], pose, 9),
    ]
  }
}

function flashlight(off: boolean) {
  return (drawing: readonly PathPart[]): PartMotion[] => [
    ...moving(
      drawing,
      ({ cx, cy, width, height }) =>
        cx > 8 && cx < 14 && cy > 10 && cy < 14 && width <= 5 && height < 4,
      [
        { at: 0.32, x: off ? -1.08 : 1.18 },
        { at: 0.62, x: off ? 0.24 : -0.18 },
      ]
    ),
    ...moving(
      drawing,
      ({ cx, x, width, height }) =>
        (cx > 15 || (!off && width > 16)) &&
        !(x < 4 && width > 16 && height > 16),
      [{ at: 0.46, scaleY: off ? 0.84 : 1.16, origin: [18, 12] }],
      { x: 22, y: 12, radius: 8 }
    ),
  ]
}

function pencil(sign: 1 | -1) {
  return (drawing: readonly PathPart[]) => {
    const tip =
      sign === 1 ? { x: 21, y: 15, radius: 9 } : { x: 4, y: 20, radius: 9 }
    return moving(
      drawing,
      ({ x, y, width, height }) =>
        sign === 1
          ? x >= 7 && y < 7 && width > 10
          : x < 5 && y > 3 && (width > 13 || (width < 5 && height < 5)),
      [
        { at: 0.34, x: 1.42 * sign, y: 0.78 },
        { at: 0.58, x: -0.68 * sign, y: -0.36 },
      ],
      tip
    )
  }
}

function wrench(off: boolean) {
  return (drawing: readonly PathPart[]) =>
    moving(
      drawing,
      ({ x, y, cx, width, height }) =>
        x >= 7 && y < (off ? 6 : 10) && cx > 12 && width < 17 && height < 17,
      [
        { at: 0.24, rotate: -3, origin: [12, 12] },
        { at: 0.53, rotate: 11, origin: [12, 12] },
      ],
      { x: 18, y: 6, radius: 9 }
    )
}

export const toolsMotions: MotionSet = {
  bolt: (d) =>
    moving(d, ({ width, height }) => width > 16 && height > 16, [
      { at: 0.19, rotate: -4, origin: [12, 12] },
      { at: 0.53, rotate: 18, origin: [12, 12] },
    ]),
  crane(d) {
    return [
      ...moving(
        d,
        ({ cx, y, width, height }) =>
          cx > 17 && y < 8 && width < 1 && height > 3,
        [{ at: 0.52, scaleY: 1.39, origin: [19, 7] }]
      ),
      ...moving(d, ({ cx, y, width }) => cx > 17 && y > 10 && width > 1, [
        { at: 0.52, y: 1.55 },
      ]),
    ]
  },
  crop(d) {
    const contours = d.filter(({ stroke, x, y }) => stroke && x < 4 && y > 5)
    const target = contours.length ? contours : d
    return track(target, [{ at: 0.55, x: -1.55, y: -1.2 }], {
      x: 17,
      y: 7,
      radius: 8,
    })
  },
  "drafting-compass": (d) => [
    ...swing(
      d.filter(({ cx, height }) => cx < 11 && height > 8),
      [11.2, 7.8],
      -8
    ),
    ...swing(
      d.filter(({ cx, height }) => cx > 13 && height > 8),
      [12.8, 7.8],
      8
    ),
  ],
  flashlight: flashlight(false),
  "flashlight-off": flashlight(true),
  gripper: (d) => [
    ...swing(
      d.filter(({ cx, height }) => cx < 10 && height > 8),
      [9.55, 11.7],
      -11
    ),
    ...swing(
      d.filter(({ cx, height }) => cx > 14 && height > 8),
      [14.45, 11.7],
      11
    ),
  ],
  hammer: (d) =>
    moving(
      d,
      () => true,
      [
        { at: 0.25, rotate: -10, origin: [4, 20] },
        { at: 0.56, rotate: 8, y: 0.55, origin: [4, 20] },
        { at: 0.73, rotate: -3, origin: [4, 20] },
      ],
      { x: 15, y: 8, radius: 15 }
    ),
  "hard-hat": (d) =>
    moving(d, ({ y }) => y < 15, [
      { at: 0.42, scaleY: 0.85, origin: [12, 17] },
      { at: 0.66, scaleY: 1.04, origin: [12, 17] },
    ]),
  hook: (d) =>
    moving(d, ({ height }) => height > 8, [
      { at: 0.28, rotate: -8, origin: [12, 2] },
      { at: 0.55, rotate: 7, origin: [12, 2] },
      { at: 0.77, rotate: -3, origin: [12, 2] },
    ]),
  lasso: (d) => [
    ...moving(d, ({ cy, width }) => cy < 11 && width > 10, [
      { at: 0.47, scaleX: 0.83, scaleY: 0.85, origin: [17, 11] },
    ]),
    ...moving(
      d,
      ({ cy, height, width }) => cy > 12 && height > 5 && width < 8,
      [
        { at: 0.4, y: 1.42, x: -0.7 },
        { at: 0.68, y: -0.35, x: 0.36 },
      ],
      { x: 20, y: 21, radius: 9 }
    ),
  ],
  "paint-bucket": (d) =>
    moving(d, ({ y, width }) => y < 5 && width >= 14, [
      { at: 0.46, scaleY: 0.65, origin: [12, 9] },
      { at: 0.72, scaleY: 1.04, origin: [12, 9] },
    ]),
  "paint-roller": (d) =>
    moving(d, ({ y, width, height }) => y < 4 && width > 14 && height < 11, [
      { at: 0.49, scaleY: 0.78, origin: [18, 5.5] },
      { at: 0.69, scaleY: 1.04, origin: [18, 5.5] },
    ]),
  paintbrush: (d) =>
    moving(
      d,
      ({ y, cy, height }) => y < 12 || (cy < 18 && height > 7),
      [
        { at: 0.42, x: 1.8, y: 0.7 },
        { at: 0.68, x: -0.65, y: -0.15 },
      ],
      { x: 14, y: 3, radius: 9 }
    ),
  palette: (d) =>
    d
      .filter(({ width, height }) => width <= 3.3 && height <= 3.3)
      .sort(
        (a, b) =>
          Math.atan2(a.cy - 12, a.cx - 12) - Math.atan2(b.cy - 12, b.cx - 12)
      )
      .flatMap((dab, index) =>
        track([dab], [{ at: 0.29 + index * 0.085, scaleX: 1.28, scaleY: 1.28 }])
      ),
  "pencil-ruler": pencil(-1),
  "pencil-ruler-2": pencil(1),
  "pipe-section": (d) => [
    ...moving(d, ({ cx, cy }) => cx < 8 && cy > 12, [{ at: 0.4, x: -1.2 }]),
    ...moving(d, ({ cx, cy }) => cx > 12 && cy < 8, [{ at: 0.53, y: -1.2 }]),
  ],
  pipette: (d) => [
    ...moving(
      d,
      ({ cx, cy, width }) => cx > 12 && cy < 12 && width > 9,
      [{ at: 0.34, scaleX: 0.82, scaleY: 0.82, origin: [12, 11] }],
      { x: 17, y: 6, radius: 9 }
    ),
    ...moving(d, ({ cx, cy, width }) => cx < 5 && cy > 18 && width < 4, [
      { at: 0.58, y: 1.3, x: -0.46 },
    ]),
  ],
  ruler: (d) =>
    d
      .filter(({ width, height }) => width < 6 && height < 6)
      .sort((a, b) => a.cx - b.cx)
      .flatMap((tick, index) =>
        track([tick], [{ at: 0.27 + index * 0.105, x: 0.7, y: 0.7 }])
      ),
  "ruler-dimension-line": (d) =>
    d
      .filter(
        ({ cx, width, height }) => cx > 5 && cx < 19 && width < 1 && height < 6
      )
      .sort((a, b) => a.cx - b.cx)
      .flatMap((tick, index) =>
        track(
          [tick],
          [
            {
              at: 0.34 + index * 0.105,
              scaleY: 1.55,
              origin: [tick.cx, tick.y],
            },
          ]
        )
      ),
  scissors: scissor(false),
  "scissors-horizontal": scissor(true),
  screwdriver: (d) =>
    moving(
      d,
      ({ cx, cy }) => cx > 11 && cy < 12,
      [
        { at: 0.26, rotate: -6, origin: [12, 12] },
        { at: 0.56, rotate: 12, origin: [12, 12] },
      ],
      { x: 19, y: 5, radius: 12 }
    ),
  spline: (d) => [
    ...moving(d, ({ cx, cy, width }) => cx > 13 && cy > 13 && width < 4, [
      { at: 0.45, x: 1.0, y: 1.5 },
    ]),
    ...moving(
      d,
      ({ cx, width, closed }) => cx > 9 && cx < 15 && width > 8 && !closed,
      [{ at: 0.45, x: 0.7, y: 2.1 }],
      { x: 13, y: 12, radius: 9 }
    ),
  ],
  "spray-can": (d) => [
    ...moving(
      d,
      ({ cx, y, width }) => cx > 14 && y < 6 && width < 8,
      [{ at: 0.29, y: 0.87 }],
      { x: 17, y: 4, radius: 5 }
    ),
    ...d
      .filter(({ cx, width }) => cx < 11 && width < 3)
      .flatMap((speck) =>
        track(
          [speck],
          [
            {
              at: 0.39 + (10 - speck.cx) * 0.03,
              x: (1 - speck.cx / 11) * -0.75,
              y: (speck.cy - 5) * 0.16,
              scaleX: 1.17,
              scaleY: 1.17,
            },
          ]
        )
      ),
  ],
  "swatch-book": (d) => [
    ...swing(
      d.filter(({ cx, cy, closed }) => cx > 12 && cy < 14 && !closed),
      [7, 17],
      -9
    ),
    ...swing(
      d.filter(({ cx, cy, closed }) => cx > 12 && cy >= 14 && !closed),
      [7, 17],
      7
    ),
  ],
  toolbox: (d) => [
    ...moving(
      d,
      ({ cx, y, width, height }) =>
        Math.abs(cx - 12) < 2 && y < 5 && width < 11 && height < 8,
      [{ at: 0.51, scaleY: 1.26, origin: [12, 8] }]
    ),
    ...moving(
      d,
      ({ cy, width, height }) => cy > 11 && cy < 17 && width < 4 && height > 2,
      [
        { at: 0.38, y: 0.62 },
        { at: 0.64, y: -0.34 },
      ]
    ),
  ],
  tools: (d) =>
    moving(
      d,
      ({ cx, cy }) => cx > 10 || cy < 7,
      [
        { at: 0.24, rotate: -6, origin: [13, 12] },
        { at: 0.57, rotate: 11, origin: [13, 12] },
      ],
      { x: 19, y: 5, radius: 10 }
    ),
  wand: (d) =>
    moving(
      d,
      ({ cx, cy, width }) => (cx > 13 && cy < 12) || width > 14,
      [
        { at: 0.31, x: 1.2, y: -0.85 },
        { at: 0.55, x: -0.45, y: 0.4 },
      ],
      { x: 19, y: 5, radius: 8 }
    ),
  wrench: wrench(false),
  "wrench-off": wrench(true),
}
