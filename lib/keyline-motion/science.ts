import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

type Drawing = readonly PathPart[]

function motion(
  parts: Drawing,
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion[] {
  return parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
}

function liquidLevel(
  drawing: Drawing,
  surfaceY: number,
  centerX: number,
  stagger = 0
): PartMotion[] {
  const inVessel = (part: PathPart) => Math.abs(part.cx - centerX) < 3
  const line = drawing.filter(
    (part) =>
      inVessel(part) && part.height < 0.15 && Math.abs(part.y - surfaceY) < 0.25
  )
  if (line.length) {
    const origin = [line[0].cx, surfaceY] as const
    const slosh = line[0].width <= 8 ? 9 : 4
    return motion(line, [
      { at: 0.25 + stagger, rotate: slosh, origin },
      { at: 0.53 + stagger, rotate: -slosh * 0.72, origin },
      { at: 0.76 + stagger, rotate: slosh * 0.22, origin },
    ])
  }

  const liquid = drawing.find(
    (part) =>
      inVessel(part) && part.fill && Math.abs(part.y - (surfaceY - 1)) < 0.25
  )
  if (liquid) {
    const origin = [liquid.cx, liquid.y + liquid.height] as const
    return motion(
      [liquid],
      [
        { at: 0.28 + stagger, scaleY: liquid.width <= 8 ? 0.76 : 0.83, origin },
        { at: 0.58 + stagger, scaleY: 1, origin },
        { at: 0.77 + stagger, scaleY: 0.95, origin },
      ]
    )
  }

  // Solid artwork marks the liquid surface with the base of the inner cutout.
  const air = drawing.find(
    (part) =>
      inVessel(part) &&
      part.fill &&
      Math.abs(part.y + part.height - (surfaceY - 1)) < 0.3
  )
  if (!air) return []
  const origin = [air.cx, air.y] as const
  return motion(
    [air],
    [
      { at: 0.29 + stagger, scaleY: air.width <= 5 ? 0.81 : 0.89, origin },
      { at: 0.55 + stagger, scaleY: 1.045, origin },
      { at: 0.78 + stagger, scaleY: 0.98, origin },
    ]
  )
}

export const scienceMotions: MotionSet = {
  atom: (drawing) =>
    motion(
      drawing.filter((p) => !p.closed),
      [
        { at: 0.21, rotate: -7, origin: [12, 12] },
        { at: 0.54, rotate: 21, origin: [12, 12] },
        { at: 0.77, rotate: 10, origin: [12, 12] },
      ]
    ),
  binoculars: (drawing) => {
    const lenses = drawing.filter(
      (p) => p.y < 6 && p.height <= 6 && p.width <= 6.1 && p.height > 0
    )
    return lenses.flatMap((lens) =>
      motion(
        [lens],
        [
          { at: 0.25, scaleY: 0.82, origin: [lens.cx, lens.y + lens.height] },
          { at: 0.55, scaleY: 1.13, origin: [lens.cx, lens.y + lens.height] },
        ]
      )
    )
  },
  dna: (drawing) =>
    // Compress the strands and rungs together so the ends of the rungs stay attached.
    motion(
      drawing,
      [
        { at: 0.2, scaleX: 1.11, origin: [12, 8] },
        { at: 0.54, scaleX: 0.62, origin: [12, 8] },
        { at: 0.78, scaleX: 1.07, origin: [12, 8] },
      ],
      { x: 12, y: 8, radius: 14 }
    ),
  "flask-conical": (drawing) => liquidLevel(drawing, 18, 12),
  "flask-conical-ban": (drawing) =>
    motion(
      drawing.filter((p) => p.x >= 13.9 && p.y >= 13.9),
      [
        { at: 0.24, rotate: -11, scaleX: 0.84, scaleY: 0.84, origin: [18, 18] },
        { at: 0.52, rotate: 6, scaleX: 1.045, scaleY: 1.045, origin: [18, 18] },
      ]
    ),
  "flask-conical-off": (drawing) =>
    motion(
      drawing.filter((p) => p.width >= 20 && p.height >= 20 && !p.closed),
      [
        { at: 0.19, scaleX: 0.91, scaleY: 0.91, origin: [12, 12] },
        { at: 0.48, scaleX: 1.035, scaleY: 1.035, origin: [12, 12] },
      ]
    ),
  "flask-round": (drawing) => liquidLevel(drawing, 16, 12),
  magnet: (drawing) =>
    drawing
      .filter((p) => p.height <= 6 && p.width <= 7 && p.y <= 7.1)
      .flatMap((pole) =>
        motion(
          [pole],
          [
            {
              at: 0.25,
              scaleX: 0.74,
              scaleY: 0.84,
              x: pole.cx < 12 ? 0.45 : -0.45,
              y: pole.y < 3 ? 0.35 : -0.9,
              origin: [pole.cx, pole.y],
            },
            {
              at: 0.54,
              scaleX: 0.95,
              x: pole.cx < 12 ? 0.12 : -0.12,
              y: 0.25,
              origin: [pole.cx, pole.y],
            },
          ]
        )
      ),
  microscope: (drawing) =>
    // Rack the objective down its diagonal while the stage and stand stay put.
    motion(
      drawing,
      [
        { at: 0.2, x: -0.6, y: -0.76 },
        { at: 0.53, x: 1.2, y: 1.55 },
        { at: 0.75, x: 0.33, y: 0.42 },
      ],
      { x: 7.3, y: 6.8, radius: 10 }
    ),
  pi: (drawing) =>
    drawing
      .filter((p) => p.height >= 12 && p.width < 5)
      .flatMap((stem, i) =>
        motion(
          [stem],
          [
            { at: 0.18 + i * 0.09, scaleY: 0.83, origin: [stem.x, stem.y] },
            { at: 0.46 + i * 0.09, scaleY: 1.045, origin: [stem.x, stem.y] },
          ]
        )
      ),
  planet: (drawing) => {
    const ring = drawing.filter(
      (p) => !p.closed && p.width >= 19 && p.height < 11
    )
    if (ring.length)
      return motion(ring, [
        { at: 0.27, rotate: -6, origin: [12, 12] },
        { at: 0.61, rotate: 9, origin: [12, 12] },
      ])
    // The solid ring is fused into the disc. Keep the far side stationary.
    return motion(
      drawing,
      [
        { at: 0.26, x: -0.62, y: 0.58 },
        { at: 0.62, x: 0.8, y: -0.72 },
      ],
      { x: 20, y: 9, radius: 9 }
    )
  },
  sigma: (drawing) =>
    motion(
      drawing,
      [
        { at: 0.23, x: -1.6 },
        { at: 0.51, x: 1.45 },
        { at: 0.77, x: -0.45 },
      ],
      { x: 11.6, y: 12, radius: 9 }
    ),
  telescope: (drawing) => {
    const poses: readonly Pose[] = [
      { at: 0.26, rotate: 6, origin: [12.5, 14.5] },
      { at: 0.59, rotate: -10, origin: [12.5, 14.5] },
      { at: 0.79, rotate: -3, origin: [12.5, 14.5] },
    ]
    const legs = drawing.filter((p) => p.y >= 15.5 && !p.closed)
    if (legs.length)
      return motion(
        drawing.filter((p) => !legs.includes(p)),
        poses
      )
    // The duotone silhouette also contains the legs. Feather the rotation above the pivot.
    return motion(drawing, poses, { x: 13, y: 7, radius: 13 })
  },
  "test-tube": (drawing) => liquidLevel(drawing, 14, 12),
  "test-tube-diagonal": (drawing) => {
    // The cavity follows the diagonal tube while its meniscus sits level.
    const liquid = drawing.filter(
      (p) =>
        (Math.abs(p.y - 13) < 0.25 && p.height < 0.15) ||
        (p.fill &&
          (Math.abs(p.y - 12) < 0.25 || (p.width < 9 && p.y > 3 && p.y < 5)))
    )
    return liquid.flatMap((part) =>
      motion(
        [part],
        [
          { at: 0.24, rotate: -4, y: -0.55, origin: [part.cx, 13] },
          { at: 0.52, rotate: 4, y: 0.75, origin: [part.cx, 13] },
        ],
        part.fill ? { x: part.cx, y: 13, radius: 8 } : undefined
      )
    )
  },
  "test-tubes": (drawing) => [
    ...liquidLevel(drawing, 13, 6),
    ...liquidLevel(drawing, 16, 18, 0.12),
  ],
}
