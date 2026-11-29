import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

function move(
  parts: readonly PathPart[],
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion[] {
  return parts.length
    ? [{ parts: parts.map(({ index }) => index), poses, region }]
    : []
}

function bookBadge(drawing: readonly PathPart[]) {
  return drawing.filter((part) => part.x >= 12.9 && part.y >= 12.9)
}

export const educationMotions: MotionSet = {
  abacus(drawing) {
    const beads = drawing.filter((part) => part.width < 1 && part.height <= 5.1)
    return [
      ...move(
        beads.filter((part) => part.cy < 12),
        [
          { at: 0.32, x: 1.9 },
          { at: 0.59, x: 1.9 },
          { at: 0.81, x: -0.35 },
        ]
      ),
      ...move(
        beads.filter((part) => part.cy > 12),
        [
          { at: 0.18, x: 0 },
          { at: 0.49, x: -1.8 },
          { at: 0.69, x: -1.8 },
          { at: 0.88, x: 0.25 },
        ]
      ),
    ]
  },
  award(drawing) {
    return move(
      drawing.filter((part) => part.y > 14 && part.width > 10),
      [
        { at: 0.32, rotate: -8, scaleX: 0.92, origin: [12, 14.8] },
        { at: 0.64, rotate: 5, scaleX: 0.97, origin: [12, 14.8] },
        { at: 0.84, rotate: -2, origin: [12, 14.8] },
      ]
    )
  },
  backpack(drawing) {
    const zipper = drawing.filter(
      (part) => part.x < 9 && part.width < 1 && part.y >= 14
    )
    if (zipper.length) {
      return move(zipper, [
        { at: 0.28, rotate: -32, scaleY: 1.1, origin: [8, 15] },
        { at: 0.58, rotate: 17, origin: [8, 15] },
        { at: 0.83, rotate: -7, origin: [8, 15] },
      ])
    }

    // Solid variants join the pull-tab to the pocket edge. Move only its tip.
    const pocket = drawing.filter(
      (part) => part.fill && part.width > 16 && part.y >= 14
    )
    return move(
      pocket,
      [
        { at: 0.29, x: 1.75, y: -0.6 },
        { at: 0.59, x: -0.82, y: 0.25 },
        { at: 0.81, x: 0.2 },
      ],
      { x: 8, y: 19, radius: 4.6 }
    )
  },
  book(drawing) {
    const spine = drawing.filter(
      (part) =>
        part.width <= 2.1 && part.cx >= 7 && part.cx <= 9 && part.height >= 7
    )
    return move(spine, [
      { at: 0.31, scaleY: 0.76, origin: [8, 5.5] },
      { at: 0.65, scaleY: 1.04, origin: [8, 5.5] },
    ])
  },
  "book-check"(drawing) {
    return move(bookBadge(drawing), [
      { at: 0.2, y: 0.35, scaleX: 0.83, scaleY: 0.83, origin: [17, 19] },
      { at: 0.48, y: -0.65, scaleX: 1.07, scaleY: 1.07, origin: [17, 19] },
      { at: 0.71, y: 0.12 },
    ])
  },
  "book-lock"(drawing) {
    const shackle = bookBadge(drawing).filter(
      (part) => !part.closed && part.cy < 17
    )
    return move(shackle, [
      { at: 0.29, scaleY: 0.53, rotate: -6, origin: [16.5, 17] },
      { at: 0.6, scaleY: 1.11, origin: [16.5, 17] },
      { at: 0.82, scaleY: 0.96, origin: [16.5, 17] },
    ])
  },
  "book-minus"(drawing) {
    return move(bookBadge(drawing), [
      { at: 0.36, scaleX: 0.47, origin: [17, 19] },
      { at: 0.62, scaleX: 1.08, origin: [17, 19] },
    ])
  },
  "book-open"(drawing) {
    const page = drawing.filter(
      (part) => part.fill && part.x >= 11.5 && part.width > 8
    )
    if (page.length) {
      return move(page, [
        { at: 0.38, scaleX: 0.38, rotate: -6, origin: [12, 14] },
        { at: 0.7, scaleX: 1.03, origin: [12, 14] },
      ])
    }

    // Fold only the fore-edge when both pages share the exterior contour.
    return move(
      drawing.filter((part) => part.width > 18),
      [
        { at: 0.39, scaleX: 0.64, y: -1.0, origin: [12, 14] },
        { at: 0.72, scaleX: 1.04, origin: [12, 14] },
      ],
      { x: 22, y: 10.5, radius: 11.5 }
    )
  },
  "book-plus"(drawing) {
    return move(bookBadge(drawing), [
      { at: 0.25, x: 0.56, y: -0.85 },
      { at: 0.53, x: -0.14, y: 0.43 },
      { at: 0.74, y: -0.14 },
    ])
  },
  "book-x"(drawing) {
    return move(bookBadge(drawing), [
      { at: 0.27, rotate: -17, origin: [17, 19] },
      { at: 0.53, rotate: 11, origin: [17, 19] },
      { at: 0.77, rotate: -4, origin: [17, 19] },
    ])
  },
  "graduation-cap"(drawing) {
    return move(
      drawing.filter((part) => part.x < 3 && part.width < 0.2 && part.y >= 8.5),
      [
        { at: 0.3, rotate: -25, origin: [2, 9] },
        { at: 0.59, rotate: 10, origin: [2, 9] },
        { at: 0.81, rotate: -7, origin: [2, 9] },
      ]
    )
  },
  teacher(drawing) {
    const marks = drawing.filter(
      (part) => part.x >= 11.5 && part.width <= 8 && part.height < 0.1
    )
    return marks.map((part): PartMotion => {
      const delay = part.cy > 8 ? 0.14 : 0
      const origin: readonly [number, number] = [part.x, part.y]
      return {
        parts: [part.index],
        poses: [
          { at: 0.24 + delay, scaleX: 0.34, origin },
          { at: 0.55 + delay, scaleX: 1.03, origin },
        ],
      }
    })
  },
}
