import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

function action(
  parts: readonly PathPart[],
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion {
  return { parts: parts.map(({ index }) => index), poses, region }
}

export const keyboardMotions: MotionSet = {
  alt(drawing) {
    const lever = drawing.filter(({ height }) => height > 11)
    return [
      action(lever, [
        { at: 0.29, rotate: 6, y: 0.7, origin: [7, 21] },
        { at: 0.59, rotate: -2.5, origin: [7, 21] },
      ]),
    ]
  },
  "delete-forward"(drawing) {
    const mark = drawing.filter(
      ({ x, y, width, height }) => x > 5 && y > 6 && width < 10 && height < 11
    )
    return [
      action(mark, [
        { at: 0.32, x: 1.25, scaleX: 0.84, scaleY: 0.84, origin: [10, 12] },
        { at: 0.6, x: -0.3, scaleX: 1.035, scaleY: 1.035, origin: [10, 12] },
      ]),
    ]
  },
  escape(drawing) {
    const arrow = drawing.filter(
      ({ x, y, width, height }) =>
        x < 4.5 && y < 4.5 && width < 15 && height < 15
    )
    return [
      action(
        arrow,
        [
          { at: 0.2, x: 0.55, y: 0.55 },
          { at: 0.53, x: -0.9, y: -0.9 },
          { at: 0.76, x: 0.25, y: 0.25 },
        ],
        { x: 4, y: 4, radius: 13 }
      ),
    ]
  },
}
