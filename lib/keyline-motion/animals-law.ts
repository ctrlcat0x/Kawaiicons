import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

const active = (parts: readonly PathPart[]) =>
  parts.filter((part) => !part.tint)
const area = (part: PathPart) => part.width * part.height
const biggest = (parts: readonly PathPart[]) =>
  [...active(parts)].sort((a, b) => area(b) - area(a))[0]

function move(part: PathPart, poses: readonly Pose[]): PartMotion {
  return { parts: [part.index], poses }
}

const local = (
  part: PathPart,
  x: number,
  y: number,
  radius: number,
  poses: readonly Pose[]
): PartMotion => ({ ...move(part, poses), region: { x, y, radius } })

function balance(drawing: readonly PathPart[], flip: boolean): PartMotion[] {
  const sign = flip ? -1 : 1
  const parts = active(drawing)
  const pans = parts.filter(
    ({ cx, width, height }) =>
      (cx < 8.5 || cx > 15.5) && width > 3 && width < 10 && height > 2
  )
  if (pans.length)
    return pans.map((pan) =>
      move(pan, [
        { at: 0.36, y: (pan.cx < 12 ? -1 : 1) * sign * 1.04 },
        { at: 0.7, y: (pan.cx < 12 ? 1 : -1) * sign * 0.3 },
      ])
    )
  const shell = biggest(drawing)
  return shell
    ? [local(shell, flip ? 6 : 18, 9, 7, [{ at: 0.43, y: -1.5 }])]
    : []
}

export const animalsAndLawMotions: MotionSet = {
  beehouse(drawing) {
    const details = active(drawing)
      .filter(({ cy, width }) => cy > 10 && width > 0.8 && width < 4.8)
      .sort((a, b) => a.cy - b.cy)
    if (details.length)
      return details.map((hole, i) =>
        move(hole, [{ at: 0.26 + (i % 5) * 0.08, scaleX: 1.14, scaleY: 1.2 }])
      )
    const body = biggest(drawing)
    return body ? [local(body, 12, 7, 6, [{ at: 0.5, y: -0.9 }])] : []
  },
  "paw-print"(drawing) {
    const parts = active(drawing)
    const pad = biggest(parts)
    const toes = parts
      .filter((part) => part !== pad && part.cy < 13 && part.width < 7)
      .sort((a, b) => a.cx - b.cx)
    return [
      ...toes.map((toe, i) =>
        move(toe, [{ at: 0.29 + i * 0.09, y: 0.75, scaleY: 0.85 }])
      ),
      ...(pad
        ? [local(pad, 12, 20, 8, [{ at: 0.62, x: 0.65, y: -0.72 }])]
        : []),
    ]
  },
  pig(drawing) {
    const parts = active(drawing)
    const eye = parts.find(
      ({ cx, cy, width, height }) =>
        cx > 13 && cy < 12 && width > 0 && width < 3.5 && height < 3.5
    )
    const body = biggest(drawing)
    return [
      ...(eye ? [move(eye, [{ at: 0.48, scaleY: 0.15 }])] : []),
      ...(body ? [local(body, 20, 12, 5, [{ at: 0.54, x: 1.35 }])] : []),
    ]
  },
  "whale-tail"(drawing) {
    const parts = active(drawing)
    const tail =
      parts
        .filter((part) => part.cy < 10)
        .sort((a, b) => area(b) - area(a))[0] ?? biggest(parts)
    return tail
      ? [
          local(tail, 10, 5, 11, [
            { at: 0.31, rotate: 11, origin: [12, 14], y: -0.8 },
            { at: 0.67, rotate: -7, origin: [12, 14] },
          ]),
        ]
      : []
  },
  gavel(drawing) {
    const parts = active(drawing)
    return parts.length
      ? [
          {
            parts: parts.map(({ index }) => index),
            region: { x: 17, y: 7, radius: 16 },
            poses: [
              { at: 0.21, rotate: -9, origin: [4, 20] },
              { at: 0.49, rotate: 8, origin: [4, 20], y: 0.65 },
              { at: 0.72, rotate: -3, origin: [4, 20] },
            ],
          },
        ]
      : []
  },
  "scale-unbalanced": (drawing) => balance(drawing, false),
  "scale-unbalanced-flip": (drawing) => balance(drawing, true),
}
