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
const all = () => true
const dot = ({ closed, width, height }: PathPart) =>
  closed && width < 4 && height < 4
const ellipse = (drawing: readonly PathPart[]) =>
  drawing
    .filter(dot)
    .sort((a, b) => a.cx - b.cx)
    .flatMap((part, i) =>
      track(
        [part],
        [
          { at: 0.28 + i * 0.13, y: -1.45, scaleY: 1.15 },
          { at: 0.5 + i * 0.13, y: 0.28, scaleY: 0.91 },
        ]
      )
    )

function delimiter(
  direction: -1 | 1,
  form: "brace" | "bracket" | "parenthesis"
) {
  return (drawing: readonly PathPart[]) => {
    const brace = form === "brace"
    if (form !== "bracket") {
      return track(
        drawing,
        [
          { at: 0.34, x: direction * (brace ? 1.38 : 1.7) },
          { at: 0.63, x: direction * -0.55 },
        ],
        { x: 12 + direction * (brace ? 1.8 : 1.4), y: 12, radius: 7.5 }
      )
    }
    return drawing.flatMap((rail) => {
      const spine = direction < 0 ? rail.x : rail.x + rail.width
      return track(
        [rail],
        [
          { at: 0.39, scaleX: 0.61, origin: [spine, 12] },
          { at: 0.63, scaleX: 1.17, origin: [spine, 12] },
        ]
      )
    })
  }
}

const compare =
  (direction: -1 | 1, withBar: boolean) => (drawing: readonly PathPart[]) => [
    ...track(
      drawing.filter(({ height }) => height > 6),
      [
        { at: 0.28, x: direction * -0.43 },
        { at: 0.55, x: direction * 1.6 },
        { at: 0.75, x: direction * -0.45 },
      ],
      { x: 12 + 5 * direction, y: withBar ? 10 : 12, radius: 8.5 }
    ),
    ...(withBar
      ? track(
          drawing.filter(({ height }) => height < 1),
          [
            { at: 0.55, scaleX: 1.08 },
            { at: 0.72, scaleX: 0.9 },
          ]
        )
      : []),
  ]

function parallel(drawing: readonly PathPart[]) {
  return drawing
    .filter(({ width, height }) => width >= 10 && height <= 5)
    .flatMap((part) => {
      const side = part.cy < 12 ? 1 : -1
      return track(
        [part],
        [
          { at: 0.31, y: side * -0.75 },
          { at: 0.56, y: side * 1.05 },
          { at: 0.76, y: side * -0.22 },
        ]
      )
    })
}

function waves(drawing: readonly PathPart[]) {
  return drawing
    .filter(({ width, height }) => width >= 10 && height <= 5)
    .flatMap((part) => {
      const at = part.cy < 12 ? 0.33 : 0.49
      return track(
        [part],
        [
          { at, y: -1.05, x: 0.7 },
          { at: at + 0.22, y: 0.52, x: -0.3 },
        ],
        { x: 17, y: part.cy, radius: 11 }
      )
    })
}

const inside = ({ x, y, width, height }: PathPart) =>
  x > 5.5 && y > 5.5 && x + width < 18.5 && y + height < 18.5
const functionMark = deform(inside, [
  { at: 0.32, x: -0.5, y: 0.48, origin: center },
  { at: 0.59, x: 0.65, y: -0.72, origin: center },
])
const piMark = deform(
  (part) => inside(part) && part.height > 4,
  [
    { at: 0.35, x: -1.48, y: 0.2 },
    { at: 0.62, x: 0.64, y: -0.18 },
  ],
  { x: 15, y: 15.5, radius: 10 }
)
const sigmaMark = deform(
  inside,
  [
    { at: 0.38, x: -1.38 },
    { at: 0.65, x: 0.56 },
  ],
  { x: 12, y: 12, radius: 7 }
)

function signPair(plusFirst: boolean) {
  return (drawing: readonly PathPart[]) =>
    ([true, false] as const).flatMap((left) => {
      const parts = drawing.filter(
        ({ x, y, width, height, tint }) =>
          !tint &&
          width <= 11 &&
          height <= 11 &&
          (left ? x + width <= 11.6 && y + height <= 12 : x >= 12.4 && y >= 12)
      )
      const origin: readonly [number, number] = left ? [6, 6] : [18, 18]
      const at = left === plusFirst ? 0.37 : 0.56
      return track(parts, [
        { at, scaleX: 0.69, scaleY: 0.69, origin },
        { at: at + 0.2, scaleX: 1.08, scaleY: 1.08, origin },
      ])
    })
}

const radicalBar = deform(
  ({ width, height }) => width > 15 && height > 13,
  [
    { at: 0.43, x: 0.9, y: -1.2 },
    { at: 0.65, x: -0.35, y: 0.5 },
  ],
  { x: 20, y: 4, radius: 10 }
)

function tally(drawing: readonly PathPart[]) {
  return [...drawing]
    .sort((a, b) => a.width - b.width || a.cx - b.cx)
    .flatMap((part, i) => {
      const slash = part.width > 5
      const at = 0.28 + i * 0.1
      const origin: readonly [number, number] = [part.cx, part.y + part.height]
      return track(
        [part],
        slash
          ? [{ at, scaleX: 0.8, scaleY: 0.8, origin: center }]
          : [
              { at, scaleY: 0.73, origin },
              { at: at + 0.14, scaleY: 1.04, origin },
            ]
      )
    })
}

export const mathMotions: MotionSet = {
  angle: deform(
    ({ width, height }) => width < 8 && height < 10,
    [
      { at: 0.34, x: -0.9, y: 0.65 },
      { at: 0.58, x: 1.1, y: -0.35 },
    ],
    { x: 10, y: 16.8, radius: 5.2 }
  ),
  asterisk: deform(all, [
    { at: 0.24, scaleX: 0.82, scaleY: 0.82, origin: center },
    { at: 0.54, scaleX: 1.13, scaleY: 1.13, origin: center },
    { at: 0.75, scaleX: 0.95, scaleY: 0.95, origin: center },
  ]),
  "brace-left": delimiter(-1, "brace"),
  "brace-right": delimiter(1, "brace"),
  "braces-ellipsis": ellipse,
  "bracket-left": delimiter(-1, "bracket"),
  "bracket-right": delimiter(1, "bracket"),
  "brackets-ellipsis": ellipse,
  "circle-function": functionMark,
  "circle-pi": piMark,
  "circle-sigma": sigmaMark,
  divide(drawing) {
    return drawing.filter(dot).flatMap((part) => {
      const direction = part.cy < 12 ? 1 : -1
      return track(
        [part],
        [
          { at: 0.34, y: 1.05 * direction, scaleY: 0.82 },
          { at: 0.62, y: -0.52 * direction, scaleY: 1.11 },
        ]
      )
    })
  },
  equal: parallel,
  "equal-approximately": waves,
  "equal-approximately-not": waves,
  "equal-not": parallel,
  "greater-than": compare(1, false),
  "greater-than-equal": compare(1, true),
  lambda: deform(
    ({ width, x }) => x < 6 && width >= 11,
    [
      { at: 0.37, x: 1.3, y: -1 },
      { at: 0.63, x: -0.55, y: 0.4 },
    ],
    { x: 18, y: 18.5, radius: 8 }
  ),
  "less-than": compare(-1, false),
  "less-than-equal": compare(-1, true),
  "math-symbols"(drawing) {
    return (
      [
        [6, 6],
        [18, 6],
        [6, 17],
        [18, 17],
      ] as const
    ).flatMap((origin, i) => {
      const parts = drawing.filter(
        ({ cx, cy }) =>
          Math.abs(cx - origin[0]) < 5 && Math.abs(cy - origin[1]) < 5
      )
      return track(parts, [
        { at: 0.29 + i * 0.12, scaleX: 0.77, scaleY: 0.77, origin },
        { at: 0.46 + i * 0.12, scaleX: 1.06, scaleY: 1.06, origin },
      ])
    })
  },
  "minus-forward-slash-plus": signPair(false),
  omega: deform(
    all,
    [
      { at: 0.36, y: -1.3, scaleX: 0.88, origin: [12, 12] },
      { at: 0.6, y: 0.42, scaleX: 1.035, origin: [12, 12] },
    ],
    { x: 12, y: 4, radius: 13 }
  ),
  "parentheses-ellipsis": ellipse,
  "parentheses-x": deform(
    ({ x, width, height }) => x >= 8 && x + width <= 16 && height < 9,
    [
      { at: 0.33, scaleX: 0.66, scaleY: 0.66, origin: center },
      { at: 0.65, scaleX: 1.08, scaleY: 1.08, origin: center },
    ]
  ),
  "parenthesis-left": delimiter(-1, "parenthesis"),
  "parenthesis-right": delimiter(1, "parenthesis"),
  phi: deform(
    all,
    [
      { at: 0.37, scaleX: 1.22, scaleY: 0.9, origin: [12, 9] },
      { at: 0.62, scaleX: 0.9, scaleY: 1.035, origin: [12, 9] },
    ],
    { x: 12, y: 8, radius: 11.5 }
  ),
  "plus-forward-slash-minus": signPair(true),
  radical: radicalBar,
  radicand(drawing) {
    return [
      ...radicalBar(drawing),
      ...track(
        drawing.filter(
          ({ x, width, y, height }) =>
            x >= 14 && width <= 8.5 && y >= 10 && height <= 8.5
        ),
        [
          { at: 0.36, scaleX: 0.74, scaleY: 0.74, origin: [19, 15] },
          { at: 0.62, scaleX: 1.07, scaleY: 1.07, origin: [19, 15] },
        ]
      ),
    ]
  },
  radius: deform(
    ({ x, width, height, cy }) =>
      x >= 10 && width < 3.8 && height < 12 && cy < 10,
    [
      { at: 0.28, rotate: -10, origin: center },
      { at: 0.56, rotate: 13, origin: center },
      { at: 0.76, rotate: -4, origin: center },
    ]
  ),
  "square-function": functionMark,
  "square-pi": piMark,
  "square-sigma": sigmaMark,
  "tally-1": tally,
  "tally-2": tally,
  "tally-3": tally,
  "tally-4": tally,
  "tally-5": tally,
  "x-line-top": deform(
    ({ height, width }) => height < 1 && width > 6,
    [
      { at: 0.36, y: -1.08, scaleX: 0.74 },
      { at: 0.65, y: 0.4, scaleX: 1.06 },
    ]
  ),
}
