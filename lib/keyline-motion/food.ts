import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

type Drawing = readonly PathPart[]
type Pick = (part: PathPart) => boolean
type Region = PartMotion["region"]

function move(
  drawing: Drawing,
  pick: Pick,
  poses: readonly Pose[],
  region?: Region
): PartMotion[] {
  const parts = drawing.filter(pick).map(({ index }) => index)
  return parts.length ? [{ parts, poses, region }] : []
}

const box = (p: PathPart, w: number, h: number) => p.width < w && p.height < h
const slash = (p: PathPart) => !p.closed && p.width >= 18 && p.height >= 18

function detail(
  drawing: Drawing,
  pick: Pick,
  poses: readonly Pose[],
  region: NonNullable<Region>
) {
  const separate = move(drawing, pick, poses, region)
  if (separate.length) return separate

  // Filled variants can join the detail to the silhouette. Move only the
  // corresponding area of that contour, with the rest held in place.
  const { x, y, radius } = region
  return move(
    drawing,
    (p) =>
      x >= p.x - radius / 2 &&
      x <= p.x + p.width + radius / 2 &&
      y >= p.y - radius / 2 &&
      y <= p.y + p.height + radius / 2,
    poses,
    region
  )
}

function steam(d: Drawing, maxY = 7.6) {
  return d
    .filter((p) => p.cy < maxY && p.height >= 1 && box(p, 5.2, 8.5))
    .sort((a, b) => a.cx - b.cx)
    .flatMap((p, i) =>
      move(d, (part) => part.index === p.index, [
        {
          at: 0.27 + i * 0.09,
          y: -0.72,
          x: i % 2 ? -0.72 : 0.64,
          scaleY: 1.08,
        },
        { at: 0.58 + i * 0.09, y: -0.28, x: i % 2 ? 0.35 : -0.34 },
      ])
    )
}

function liquid(d: Drawing, x: number, y: number, pick: Pick, strength = 1) {
  return detail(
    d,
    pick,
    [
      { at: 0.27, rotate: -5 * strength, y: -0.5 * strength, origin: [x, y] },
      { at: 0.58, rotate: 4 * strength, y: 0.43 * strength, origin: [x, y] },
      { at: 0.82, rotate: -1.6 * strength, origin: [x, y] },
    ],
    { x, y, radius: 11 }
  )
}

function sprig(d: Drawing, x: number, y: number, pick: Pick) {
  return move(
    d,
    pick,
    [
      { at: 0.28, rotate: -13, x: 0.62, origin: [x, y + 3] },
      { at: 0.57, rotate: 11, x: -0.58, origin: [x, y + 3] },
      { at: 0.8, rotate: -3, origin: [x, y + 3] },
    ],
    { x, y, radius: 7.5 }
  )
}

function bubbles(d: Drawing, pick: Pick) {
  const items = d.filter(pick).sort((a, b) => a.cy - b.cy || a.cx - b.cx)
  return items.flatMap((item, i) =>
    move(d, (p) => p.index === item.index, [
      { at: 0.28 + (i % 5) * 0.075, y: -0.68, scaleX: 1.16, scaleY: 1.16 },
      { at: 0.59 + (i % 5) * 0.06, y: 0.33, scaleX: 0.91, scaleY: 0.92 },
    ])
  )
}

function bottledDrink(d: Drawing, x: number, surface: number) {
  return liquid(
    d,
    x,
    surface,
    (p) => p.cx < 11 && p.cy > 9 && p.width > 4 && p.height < 20
  )
}

function stemmedDrink(d: Drawing, surface: number) {
  return liquid(
    d,
    12,
    surface,
    (p) => p.cy < 14 && p.width > 5 && p.height < 16
  )
}

export const foodMotions: MotionSet = {
  apple: (d) =>
    sprig(d, 15, 4.5, (p) => p.y < 5 && (p.cy < 10 || p.height > 17)),
  avocado: (d) =>
    move(
      d,
      (p) => p.cx > 7 && p.cx < 13 && p.cy > 11 && p.cy < 17 && box(p, 11, 11),
      [
        { at: 0.28, y: 0.62, scaleY: 0.83, origin: [10, 15] },
        { at: 0.56, y: -0.75, scaleX: 1.1, scaleY: 1.08, origin: [10, 15] },
      ]
    ),
  banana: (d) => sprig(d, 3.5, 5, (p) => p.x < 6 && p.y < 9),
  beef: (d) =>
    move(d, (p) => p.cx > 13 && p.cy > 6 && p.cy < 12 && box(p, 8, 8), [
      { at: 0.26, scaleX: 1.19, scaleY: 0.86, origin: [16, 10] },
      { at: 0.56, scaleX: 0.91, scaleY: 1.13, origin: [16, 10] },
    ]),
  beer: (d) =>
    detail(
      d,
      (p) => p.cy < 10.8 && p.width > 8 && p.height < 10,
      [
        { at: 0.3, y: -0.78, x: -0.5, scaleY: 1.1, origin: [11, 9] },
        { at: 0.61, y: 0.32, x: 0.45, scaleY: 0.92, origin: [11, 9] },
      ],
      { x: 10.5, y: 5.6, radius: 10 }
    ),
  bottle: (d) =>
    liquid(d, 12, 15, (p) => p.width > 5 && p.cy > 12 && p.height < 11),
  "bottle-baby": (d) =>
    detail(
      d,
      (p) => p.cx > 13 && p.cy > 11 && box(p, 5, 6),
      [
        { at: 0.3, y: -0.7, scaleY: 1.17, origin: [16, 14] },
        { at: 0.6, y: 0.3, scaleY: 0.92, origin: [16, 14] },
      ],
      { x: 16, y: 14, radius: 6 }
    ),
  "bottle-beer": (d) => bottledDrink(d, 6, 14),
  "bottle-champagne": (d) =>
    detail(
      d,
      (p) => p.cx < 10 && p.cy < 6.2 && box(p, 7, 5),
      [
        { at: 0.29, y: -0.55, rotate: 6, origin: [7, 5] },
        { at: 0.56, y: 0.92, rotate: -9, origin: [7, 5] },
      ],
      { x: 7, y: 5, radius: 7 }
    ),
  "bottle-soda": (d) =>
    move(
      d,
      (p) => p.cx > 11 && p.y < 8 && p.cy < 15,
      [
        { at: 0.23, rotate: -10, origin: [18, 10] },
        { at: 0.55, rotate: 13, origin: [18, 10] },
      ],
      { x: 19, y: 6.5, radius: 7 }
    ),
  "bottle-wine": (d) => bottledDrink(d, 7, 14),
  breakfast: (d) => steam(d),
  "burger-box-hot": (d) => steam(d),
  cake: (d) =>
    move(d, (p) => p.cy < 8 && box(p, 5, 5), [
      { at: 0.25, x: -0.63, y: -0.35, scaleY: 1.13 },
      { at: 0.55, x: 0.54, y: 0.28, scaleY: 0.79 },
      { at: 0.76, x: -0.24 },
    ]),
  "can-soda": (d) =>
    move(d, (p) => p.cx > 12.2 && p.cy < 8 && box(p, 7, 7), [
      { at: 0.28, rotate: -19, y: -0.5, origin: [14, 7] },
      { at: 0.61, rotate: 11, origin: [14, 7] },
    ]),
  champagne: (d) => stemmedDrink(d, 6),
  "chef-hat": (d) =>
    move(
      d,
      (p) => p.cy < 12 && p.width > 14,
      [
        { at: 0.27, y: -0.9, scaleX: 1.05, origin: [12, 18] },
        { at: 0.57, y: 0.56, scaleX: 0.94, origin: [12, 18] },
      ],
      { x: 12, y: 4, radius: 14 }
    ),
  "cocktail-tropical": (d) => stemmedDrink(d, 7),
  coffee: (d) => steam(d),
  "coffee-maker": (d) =>
    detail(
      d,
      (p) => p.cy > 9 && p.cy < 15.2 && p.cx > 6 && p.cx < 16 && box(p, 13, 6),
      [
        { at: 0.25, y: -0.62, scaleY: 0.91, origin: [12, 10] },
        { at: 0.57, y: 0.72, scaleY: 1.23, origin: [12, 10] },
      ],
      { x: 12, y: 12, radius: 8 }
    ),
  "coffee-pot": (d) =>
    move(d, (p) => p.cy < 9 && p.cx < 15 && p.width > 8, [
      { at: 0.29, y: -1.08, rotate: -6, origin: [15, 9] },
      { at: 0.56, y: 0.28, rotate: 2, origin: [15, 9] },
    ]),
  cookie: (d) =>
    move(d, (p) => p.cx > 18 && box(p, 6, 7), [
      { at: 0.33, x: 0.52, y: -0.78, rotate: -14 },
      { at: 0.64, x: 0.2, y: 0.52, rotate: 8 },
    ]),
  "cooking-pot-off": (d) =>
    move(d, (p) => !slash(p) && p.cy < 8.4 && p.width > 2.2, [
      { at: 0.32, y: -0.87, rotate: 3, origin: [12, 8] },
      { at: 0.64, y: 0.25, origin: [12, 8] },
    ]),
  croissant: (d) =>
    [-1, 1].flatMap((side) =>
      move(
        d,
        (p) =>
          Math.sign(p.cx - 12) === side && Math.abs(p.cx - 12) > 4 && p.cy > 12,
        [
          {
            at: 0.28,
            rotate: side * 12,
            x: side * 0.4,
            origin: [12 + side * 5, 13],
          },
          { at: 0.58, rotate: -side * 7, origin: [12 + side * 5, 13] },
        ]
      )
    ),
  "cup-soda": (d) =>
    move(
      d,
      (p) => p.cy < 8.5 && p.y < 6.5 && p.width < 19,
      [
        { at: 0.27, rotate: -14, origin: [12, 6.5] },
        { at: 0.57, rotate: 12, origin: [12, 6.5] },
      ],
      { x: 15, y: 3, radius: 6.5 }
    ),
  cupcake: (d) =>
    move(d, (p) => p.cy < 5.2 && box(p, 5, 5), [
      { at: 0.27, y: -0.5, x: -0.6, rotate: -9 },
      { at: 0.57, y: 0.55, x: 0.42, scaleY: 0.83, rotate: 11 },
    ]),
  donut: (d) =>
    bubbles(d, (p) => box(p, 4.5, 5.2) && Math.abs(p.cx - 12) > 2.5),
  drumstick: (d) =>
    move(d, (p) => p.cx < 11 && p.cy > 14 && box(p, 13, 14), [
      { at: 0.28, rotate: -11, origin: [11, 13] },
      { at: 0.57, rotate: 8, origin: [11, 13] },
    ]),
  "glass-water": (d) =>
    liquid(d, 12, 7, (p) => p.width > 10 && p.cy < 10 && p.height < 10),
  grape: (d) => sprig(d, 14, 4.3, (p) => p.cy < 8 && p.y < 5.5 && p.width < 11),
  grill: (d) => {
    const wisps = steam(d, 8)
    return wisps.length
      ? wisps
      : detail(
          d,
          (p) => p.y < 4 && p.width < 5,
          [
            { at: 0.28, x: -0.7, y: -0.35, origin: [12, 9] },
            { at: 0.57, x: 0.62, origin: [12, 9] },
          ],
          { x: 12, y: 3.5, radius: 9 }
        )
  },
  hamburger: (d) =>
    move(d, (p) => p.cy < 10 && p.width > 12, [
      { at: 0.27, y: -0.96, scaleX: 1.04, origin: [12, 11] },
      { at: 0.57, y: 0.48, scaleY: 0.87, origin: [12, 11] },
    ]),
  "hot-tea": (d) => steam(d),
  martini: (d) => stemmedDrink(d, 7),
  pear: (d) => sprig(d, 15, 3.5, (p) => p.y < 5 && (p.cy < 8 || p.height > 17)),
  pitcher: (d) =>
    liquid(
      d,
      12,
      12.5,
      (p) =>
        p.cx < 16 && p.cy >= 10 && p.cy < 19 && p.width >= 8 && p.height < 13
    ),
  pizza: (d) => bubbles(d, (p) => box(p, 5.3, 5.3) && p.cy > 9),
  popcorn: (d) =>
    detail(
      d,
      (p) => p.cy < 10 && p.width > 11 && p.height < 13,
      [
        { at: 0.22, y: 0.65, scaleY: 0.92, origin: [12, 11] },
        { at: 0.46, y: -1.2, scaleY: 1.1, origin: [12, 11] },
        { at: 0.69, y: 0.3, origin: [12, 11] },
      ],
      { x: 12, y: 5, radius: 12 }
    ),
  salad: (d) =>
    [-1, 1].flatMap((side) =>
      move(
        d,
        (p) =>
          Math.sign(p.cx - 12) === side &&
          p.cy < 10.8 &&
          p.height > 2 &&
          p.width < 14,
        [
          {
            at: side === -1 ? 0.4 : 0.51,
            rotate: side * 10,
            y: -0.85,
            origin: [12 + side * 4, 12],
          },
          { at: 0.72, rotate: -side * 4, origin: [12 + side * 4, 12] },
        ]
      )
    ),
  slice: (d) =>
    move(d, (p) => p.cx < 9 && p.cy > 13 && box(p, 12, 12), [
      { at: 0.26, x: -0.92, y: 0.72, rotate: -8 },
      { at: 0.58, x: 0.22, y: -0.16, rotate: 4 },
    ]),
  soup: (d) => steam(d, 8.2),
  taco: (d) =>
    move(
      d,
      (p) => p.cy < 13 && p.width > 13,
      [
        { at: 0.29, y: -0.84, x: -0.54 },
        { at: 0.58, y: 0.45, x: 0.31 },
      ],
      { x: 11, y: 7, radius: 12 }
    ),
  teapot: (d) =>
    move(d, (p) => p.cy < 10 && p.cx > 8 && p.cx < 16 && box(p, 8, 7), [
      { at: 0.26, y: -0.96, rotate: -5, origin: [12, 9] },
      { at: 0.56, y: 0.33, rotate: 3, origin: [12, 9] },
    ]),
  tumbler: (d) =>
    liquid(d, 12, 8, (p) => p.width > 11 && p.cy < 11 && p.height < 8),
  utensils: (d) =>
    move(d, (p) => p.cy < 11 && p.cx < 11 && box(p, 9, 15), [
      { at: 0.3, rotate: -11, origin: [5, 13] },
      { at: 0.58, rotate: 8, origin: [5, 13] },
    ]),
  wine: (d) => stemmedDrink(d, 9),
  "wine-crack": (d) =>
    move(
      d,
      (p) => p.cy < 13 && p.y < 8 && p.height > 4,
      [
        { at: 0.25, x: 0.95, y: -0.38 },
        { at: 0.54, x: -0.65, y: 0.25 },
      ],
      { x: 12, y: 6, radius: 8 }
    ),
}
