import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

type Drawing = readonly PathPart[]
type PartTest = (part: PathPart) => boolean

function track(
  drawing: Drawing,
  pick: PartTest,
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion[] {
  const parts = drawing.filter(pick).map(({ index }) => index)
  return parts.length ? [{ parts, poses, region }] : []
}

const within = (part: PathPart, width = 12, height = 12) =>
  part.width < width && part.height < height
const shieldMark = (part: PathPart) =>
  within(part, 13, 13) &&
  Math.abs(part.cx - 12) < 3 &&
  part.cy > 5 &&
  part.cy < 21
const center = [12, 12] as const
const slash = (part: PathPart) =>
  part.width >= 18 && part.height >= 18 && !part.closed

function alert(drawing: Drawing) {
  const upright = (p: PathPart) => shieldMark(p) && p.height > 3 && p.cy < 13.5
  const dot = (p: PathPart) =>
    shieldMark(p) && p.cy > 14 && p.width < 4 && p.height < 4
  return [
    ...track(drawing, upright, [
      { at: 0.22, y: -0.76, scaleY: 0.92 },
      { at: 0.45, y: 0.7, scaleY: 1.08 },
      { at: 0.7, y: -0.2 },
    ]),
    ...track(drawing, dot, [
      { at: 0.46, y: 0.5, scaleY: 0.73 },
      { at: 0.69, y: -0.27, scaleY: 1.13 },
    ]),
  ]
}

const reject = (d: Drawing) =>
  track(d, shieldMark, [
    { at: 0.25, rotate: -13, scaleX: 0.9, scaleY: 0.9, origin: center },
    { at: 0.52, rotate: 9, scaleX: 1.05, scaleY: 1.05, origin: center },
    { at: 0.73, rotate: -3, origin: center },
  ])

function camera(drawing: Drawing, powerOff = false) {
  return track(
    drawing,
    (part) =>
      part.cy < 13 && part.cx >= 7.5 && part.width < 17 && part.height < 14,
    [
      { at: 0.23, rotate: powerOff ? 4 : -5, origin: [7.35, 9.8] },
      { at: 0.59, rotate: powerOff ? 8 : 12, origin: [7.35, 9.8] },
      { at: 0.79, rotate: powerOff ? 1 : 3, origin: [7.35, 9.8] },
    ]
  )
}

function diagonalKey(drawing: Drawing) {
  return track(
    drawing,
    () => true,
    [
      { at: 0.24, scaleX: 1.12, origin: [11, 12], rotate: -4 },
      { at: 0.58, scaleX: 0.78, rotate: 7, origin: [11, 12] },
      { at: 0.78, scaleX: 1.05, rotate: -1, origin: [11, 12] },
    ],
    { x: 16.4, y: 7.6, radius: 11 }
  )
}

function shackle(drawing: Drawing, off = false, small = false) {
  const crown = small ? ([12, 8.5] as const) : ([12, 3.5] as const)
  return track(
    drawing,
    (part) => {
      if (slash(part)) return false
      if (small) return shieldMark(part) && part.cy < 13.5
      if (part.cy < 10.7 && part.width < 15) return true
      return off && part.x < 7 && part.y < 7.5 && part.width < 20
    },
    [
      { at: 0.19, y: 0.35, x: -0.23 },
      {
        at: 0.52,
        y: small ? -1.1 : off ? -0.95 : -1.7,
        x: off ? -0.5 : 0.9,
        rotate: small ? 5 : 7,
        origin: [12, small ? 13 : 10],
      },
      { at: 0.77, y: 0.22, rotate: -3, origin: [12, small ? 13 : 10] },
    ],
    { x: crown[0], y: crown[1], radius: small ? 4.5 : 7.4 }
  )
}

export const securityMotions: MotionSet = {
  "badge-alert": alert,
  "badge-x": reject,
  "brick-wall": (d) =>
    track(
      d,
      (p) =>
        p.width < 5 && p.height > 3 && p.height < 8 && p.cy > 9 && p.cy < 15,
      [
        { at: 0.26, x: -0.66 },
        { at: 0.53, x: 1.03 },
        { at: 0.76, x: -0.26 },
      ]
    ),
  cctv: (d) => camera(d),
  "cctv-off": (d) => camera(d, true),
  key(d) {
    return [
      ...track(d, (p) => p.cx > 11, [
        { at: 0.25, scaleY: 0.88, origin: [10, 12] },
        { at: 0.57, scaleY: -0.72, origin: [10, 12] },
        { at: 0.78, scaleY: 0.85, origin: [10, 12] },
      ]),
      ...track(d, (p) => p.cx < 11, [
        { at: 0.55, scaleY: 0.72, origin: [10, 12] },
        { at: 0.82, scaleY: 1.04, origin: [10, 12] },
      ]),
    ]
  },
  "key-round": diagonalKey,
  "key-square": diagonalKey,
  lock: (d) => shackle(d),
  "lock-off": (d) => shackle(d, true),
  password: (d) =>
    [4, 12, 20].flatMap((x, i) =>
      track(d, (p) => Math.abs(p.cx - x) < 1 && p.cy < 13 && within(p, 7, 8), [
        {
          at: 0.22 + i * 0.18,
          y: 0.83,
          scaleX: 0.79,
          scaleY: 0.72,
          origin: [x, 10],
        },
        {
          at: 0.42 + i * 0.18,
          y: -0.28,
          scaleX: 1.11,
          scaleY: 1.13,
          origin: [x, 10],
        },
      ])
    ),
  radar(d) {
    return [
      ...track(
        d,
        (p) => p.width > 15 && p.height > 15,
        [
          { at: 0.23, rotate: -16, origin: center },
          { at: 0.57, rotate: 24, origin: center },
          { at: 0.77, rotate: 9, origin: center },
        ],
        { x: 17.9, y: 6.2, radius: 10.4 }
      ),
      ...track(d, (p) => within(p, 5, 5), [
        { at: 0.48, scaleX: 0.74, scaleY: 0.74, origin: center },
        { at: 0.65, scaleX: 1.26, scaleY: 1.26, origin: center },
      ]),
    ]
  },
  "scan-eye": (d) =>
    track(
      d,
      (p) =>
        within(p, 5, 5) &&
        Math.abs(p.cx - 12) < 1.7 &&
        Math.abs(p.cy - 12) < 1.7,
      [
        { at: 0.26, x: -1.85 },
        { at: 0.58, x: 1.8 },
        { at: 0.81, x: 0.55 },
      ]
    ),
  "scan-face": (d) => [
    ...track(
      d,
      (p) =>
        within(p, 5, 5) &&
        p.cx > 7.8 &&
        p.cx < 16.1 &&
        Math.abs(p.cy - 11) < 1.3,
      [
        { at: 0.42, scaleY: 0.28, y: 0.32 },
        { at: 0.63, scaleY: 1.09 },
      ]
    ),
    ...track(
      d,
      (p) => Math.abs(p.cx - 12) < 1.6 && p.cy > 14 && within(p, 10, 5),
      [{ at: 0.65, scaleX: 1.17, scaleY: 1.12 }]
    ),
  ],
  "scan-line": (d) =>
    track(d, (p) => p.width > 14 && p.height < 4 && Math.abs(p.cy - 12) < 3, [
      { at: 0.22, y: -3.1, scaleX: 0.93 },
      { at: 0.64, y: 3.2, scaleX: 0.96 },
      { at: 0.81, y: 1.35 },
    ]),
  "scan-search": (d) =>
    track(
      d,
      (p) => p.cx >= 8.1 && p.cx < 17 && p.cy >= 8.1 && p.cy < 17 && within(p),
      [
        { at: 0.23, x: -0.54, y: -0.58, origin: [11, 11] },
        {
          at: 0.6,
          x: 1.14,
          y: 1.12,
          scaleX: 1.12,
          scaleY: 1.12,
          origin: [11, 11],
        },
      ]
    ),
  "scan-user": (d) => [
    ...track(
      d,
      (p) => Math.abs(p.cx - 12) < 1.35 && p.cy < 11 && within(p, 7, 7),
      [
        { at: 0.29, y: 0.66, scaleY: 0.86 },
        { at: 0.59, y: -0.64 },
      ]
    ),
    ...track(
      d,
      (p) => Math.abs(p.cx - 12) < 1.35 && p.cy > 13 && within(p, 12, 7),
      [{ at: 0.46, scaleY: 1.14, y: 0.35, origin: [12, 18] }]
    ),
  ],
  shield: (d) =>
    track(
      d,
      (p) => p.width >= 14 && p.height >= 18,
      [
        { at: 0.26, y: 1.55, scaleX: 0.9, origin: [12, 2] },
        { at: 0.55, y: -0.73 },
      ],
      { x: 12, y: 4, radius: 10 }
    ),
  "shield-alert": alert,
  "shield-check": (d) =>
    track(d, shieldMark, [
      { at: 0.23, scaleX: 0.8, scaleY: 0.83, x: -0.32, origin: [9, 13] },
      {
        at: 0.53,
        scaleX: 1.1,
        scaleY: 1.13,
        x: 0.42,
        y: -0.36,
        origin: [9, 13],
      },
    ]),
  "shield-heart": (d) =>
    track(d, shieldMark, [
      { at: 0.23, scaleX: 1.14, scaleY: 1.16, origin: center },
      { at: 0.41, scaleX: 0.93, scaleY: 0.93, origin: center },
      { at: 0.58, scaleX: 1.09, scaleY: 1.11, origin: center },
    ]),
  "shield-info": (d) =>
    track(d, (p) => shieldMark(p) && p.cy < 9, [
      { at: 0.34, y: -1, scaleX: 0.88, scaleY: 1.1 },
      { at: 0.6, y: 0.3, scaleX: 1.17, scaleY: 0.82 },
    ]),
  "shield-lock": (d) => shackle(d, false, true),
  "shield-minus": (d) =>
    track(d, shieldMark, [
      { at: 0.29, scaleX: 0.65, origin: center },
      { at: 0.58, scaleX: 1.13, origin: center },
    ]),
  "shield-off": (d) =>
    track(d, slash, [
      { at: 0.27, scaleX: 0.78, scaleY: 0.78, origin: [22, 22] },
      { at: 0.55, scaleX: 1.035, scaleY: 1.035, origin: [22, 22] },
    ]),
  "shield-plus": (d) =>
    track(d, shieldMark, [
      { at: 0.29, scaleX: 0.7, scaleY: 0.7, origin: center },
      { at: 0.58, scaleX: 1.14, scaleY: 1.14, origin: center },
    ]),
  "shield-search": (d) =>
    track(d, shieldMark, [
      { at: 0.26, x: -0.74, y: -0.37 },
      { at: 0.61, x: 0.9, y: 0.84, rotate: -6, origin: [11.5, 11] },
    ]),
  "shield-user": (d) =>
    track(d, (p) => shieldMark(p) && p.cy < 13, [
      { at: 0.35, scaleY: 0.83, y: 0.54 },
      { at: 0.61, scaleY: 1.08, y: -0.41 },
    ]),
  "shield-x": reject,
  siren: (d) =>
    [-1, 0, 1].flatMap((side) =>
      track(
        d,
        (p) =>
          p.cy < 8 &&
          within(p, 4, 4) &&
          (Math.abs(p.cx - 12) < 1.8 ? 0 : Math.sign(p.cx - 12)) === side,
        [
          {
            at: 0.22 + (side + 1) * 0.12,
            x: side * 0.93,
            y: -0.92,
            scaleX: 1.3,
            scaleY: 1.22,
          },
          { at: 0.46 + (side + 1) * 0.12, x: -side * 0.15, y: 0.1 },
        ]
      )
    ),
  vault(d) {
    return [
      ...track(
        d,
        (p) => p.cx > 12 && p.cy > 10 && p.cy < 13.5 && within(p, 4.5, 6),
        [
          { at: 0.29, rotate: 46, origin: [13, 12] },
          { at: 0.56, rotate: 72, origin: [13, 12] },
          { at: 0.81, rotate: 18, origin: [13, 12] },
        ]
      ),
      ...track(
        d,
        (p) =>
          p.closed &&
          p.width >= 7 &&
          p.width < 13 &&
          p.height >= 7 &&
          p.height < 13 &&
          p.cx > 9 &&
          p.cx < 14,
        [
          { at: 0.6, scaleX: 0.86, x: -0.1, origin: [7.5, 12] },
          { at: 0.82, scaleX: 1.02, origin: [7.5, 12] },
        ]
      ),
    ]
  },
}
