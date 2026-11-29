import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

type Region = NonNullable<PartMotion["region"]>
function track(
  parts: readonly PathPart[],
  poses: Pose[],
  region?: Region
): PartMotion[] {
  return parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
}

const processEdge =
  (region: Region, peak: Pose, recoil: Pose) =>
  (drawing: readonly PathPart[]) =>
    track(drawing, [peak, recoil], region)

function logicGate(
  drawing: readonly PathPart[],
  inverted = false,
  control = false
): PartMotion[] {
  const inputs = drawing.filter(
    ({ x, width, height, y }) =>
      x < 3.2 && x + width < 11.2 && width > 1 && height < 2.7 && y > 4.5
  )
  const output = drawing.filter(
    ({ x, cx, y, width, height }) =>
      x > 14.5 &&
      cx > 17 &&
      y > 6.8 &&
      y < 16 &&
      width < 9 &&
      height < (inverted ? 7 : 3.5)
  )
  const enable = control
    ? drawing.filter(
        ({ cx, y, width, height }) =>
          cx > 10 && cx < 17 && y < 7 && width <= 2.5 && height >= 1.5
      )
    : []
  const inputTracks = inputs.map((part, index): PartMotion => ({
    parts: [part.index],
    poses: [
      {
        at: 0.27 + index * 0.08,
        scaleX: 0.68,
        origin: [part.x + part.width, part.cy],
      },
    ],
  }))
  const parts = new Set([...inputs, ...enable])
  return [
    ...track(enable, [{ at: 0.22, scaleY: 0.65, origin: [13, 9] }]),
    ...inputTracks,
    ...track(
      output.length ? output : drawing.filter((part) => !parts.has(part)),
      [
        { at: 0.43, x: -0.35 },
        { at: 0.67, x: 1.1, scaleY: inverted ? 1.1 : 1 },
      ],
      { x: 21, y: control ? 14 : 12, radius: 6.5 }
    ),
  ]
}

const gate =
  (inverted = false, control = false) =>
  (drawing: readonly PathPart[]) =>
    logicGate(drawing, inverted, control)

const connection =
  (x: number, y: number, direction: number) => (drawing: readonly PathPart[]) =>
    track(
      drawing,
      [
        { at: 0.24, x: -0.4 * direction },
        { at: 0.57, x: 1.25 * direction },
      ],
      { x, y, radius: 7.5 }
    )

const pageRipple = (drawing: readonly PathPart[]) =>
  track(
    drawing,
    [
      { at: 0.29, y: 1.02, x: -0.32 },
      { at: 0.58, y: -1.26, x: 0.48 },
      { at: 0.76, y: 0.32 },
    ],
    { x: 17.5, y: 18, radius: 10 }
  )

export const diagramMotions: MotionSet = {
  "diagram-predecessor": connection(20, 17, -1),
  "diagram-project": connection(18, 18, 1),
  "diagram-subtask": connection(18, 18, 1),
  "diagram-successor": connection(17, 8, 1),
  "flow-delay": processEdge(
    { x: 20, y: 12, radius: 10 },
    { at: 0.47, x: 1.5 },
    { at: 0.71, x: -0.5 }
  ),
  "flow-display": processEdge(
    { x: 3, y: 12, radius: 9 },
    { at: 0.43, x: -1.3, scaleY: 1.15, origin: [10, 12] },
    { at: 0.69, x: 0.38 }
  ),
  "flow-document": pageRipple,
  "flow-documents": pageRipple,
  "flow-loop-limit": processEdge(
    { x: 17, y: 6, radius: 8 },
    { at: 0.45, y: -1.35 },
    { at: 0.7, y: 0.45 }
  ),
  "flow-manual-input": processEdge(
    { x: 17, y: 5, radius: 10 },
    { at: 0.42, y: 1.4, x: -0.42 },
    { at: 0.68, y: -0.45 }
  ),
  "flow-manual-operation": processEdge(
    { x: 16, y: 18, radius: 9 },
    { at: 0.43, scaleX: 0.8, y: 0.65, origin: [12, 17] },
    { at: 0.68, scaleX: 1.05, origin: [12, 17] }
  ),
  "flow-off-page": processEdge(
    { x: 12, y: 19, radius: 9 },
    { at: 0.53, y: 1.48 },
    { at: 0.73, y: -0.42 }
  ),
  "flow-sort"(drawing) {
    const divider = drawing.filter(
      ({ cy, width, height }) =>
        Math.abs(cy - 12) < 1.5 && width >= 12 && height < 2.5
    )
    if (divider.length)
      return track(divider, [
        { at: 0.31, scaleX: 0.77, origin: [12, 12] },
        { at: 0.56, scaleX: 1.015, origin: [12, 12] },
      ])
    return track(drawing, [{ at: 0.41, scaleX: 0.86, origin: [12, 12] }], {
      x: 18.5,
      y: 12,
      radius: 7,
    })
  },
  "flow-stored-data": processEdge(
    { x: 19, y: 12, radius: 9 },
    { at: 0.51, x: -1.3, scaleY: 0.91, origin: [13, 12] },
    { at: 0.72, x: 0.42 }
  ),
  "flow-terminator": processEdge(
    { x: 19, y: 12, radius: 9 },
    { at: 0.48, x: -1.3, scaleY: 1.12, origin: [15, 12] },
    { at: 0.7, x: 0.35 }
  ),
  "gate-and": gate(),
  "gate-buffer": gate(),
  "gate-buffer-tri-state": gate(false, true),
  "gate-nand": gate(true),
  "gate-nor": gate(true),
  "gate-not": gate(true),
  "gate-or": gate(),
  "gate-xnor": gate(true),
  "gate-xor": gate(),
  "nodes-cycle"(drawing) {
    const nodes = drawing.filter(({ width, height }) => width < 7 && height < 7)
    if (!nodes.length)
      return track(drawing, [{ at: 0.49, rotate: 8, origin: [12, 12] }], {
        x: 18,
        y: 9,
        radius: 9,
      })
    return nodes.map((node) => ({
      parts: [node.index],
      poses: [
        {
          at: node.cy < 9 ? 0.27 : node.cx > 12 ? 0.46 : 0.65,
          scaleX: 1.24,
          scaleY: 1.24,
        },
      ],
    }))
  },
  "wave-square": processEdge(
    { x: 13, y: 9, radius: 9 },
    { at: 0.47, x: 1.45 },
    { at: 0.72, x: -0.48 }
  ),
}
