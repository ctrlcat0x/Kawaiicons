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

export const symbolsMotions: MotionSet = {
  peace(drawing) {
    const spokes = drawing.filter((part) =>
      part.fill
        ? !part.tint && part.width >= 12 && part.width < 17 && part.height > 16
        : part.y >= 1.5 && part.width < 8 && part.height >= 5
    )
    // The four spoke ends meet the rim. Disturb the shared center instead.
    return track(
      spokes,
      [
        { at: 0.3, y: 1.15 },
        { at: 0.59, y: -0.7 },
        { at: 0.76, y: 0.25 },
      ],
      { x: 12, y: 12, radius: 5.8 }
    )
  },
  "yin-yang"(drawing) {
    return drawing
      .filter(({ closed, width, height }) => closed && width < 4 && height < 4)
      .flatMap((seed) => {
        const direction = seed.cy < 12 ? 1 : -1
        return track(
          [seed],
          [
            { at: 0.34, y: direction * 1.15, scaleX: 0.82, scaleY: 0.82 },
            { at: 0.65, y: direction * -0.4, scaleX: 1.06, scaleY: 1.06 },
          ]
        )
      })
  },
  "zodiac-aquarius"(drawing) {
    // The far crests rise one after the other, anchored at the left shoreline.
    return drawing.flatMap((wave) => {
      const at = wave.cy < 12 ? 0.35 : 0.5
      return track(
        [wave],
        [
          { at, x: 0.8, y: -1.35 },
          { at: at + 0.24, y: 0.6 },
        ],
        { x: 18, y: wave.cy, radius: 10 }
      )
    })
  },
  "zodiac-aries"(drawing) {
    return track(
      drawing,
      [
        { at: 0.3, scaleX: 0.79, y: 0.45, origin: [12, 5] },
        { at: 0.58, scaleX: 1.12, y: -0.5, origin: [12, 5] },
      ],
      { x: 12, y: 3, radius: 20 }
    )
  },
  "zodiac-cancer"(drawing) {
    // Flex the open pincer tips without moving their circular joints.
    return drawing
      .filter(
        ({ closed, width, height }) => !closed && width > 12 && height < 7
      )
      .flatMap((pincer) => {
        const upper = pincer.cy < 12
        const sign = upper ? 1 : -1
        return track(
          [pincer],
          [
            { at: upper ? 0.36 : 0.46, x: -0.65 * sign, y: 1.6 * sign },
            { at: 0.68, x: 0.3 * sign, y: -0.6 * sign },
          ],
          { x: upper ? 20 : 4, y: upper ? 8 : 16, radius: 6.7 }
        )
      })
  },
  "zodiac-capricorn"(drawing) {
    return track(
      drawing.filter(({ closed, cx }) => closed && cx > 15),
      [
        { at: 0.33, y: -1.25, rotate: -9, scaleY: 0.84, origin: [13, 17] },
        { at: 0.65, y: 0.53, rotate: 4, origin: [13, 17] },
      ],
      { x: 21, y: 17, radius: 8.8 }
    )
  },
  "zodiac-gemini"(drawing) {
    return drawing
      .filter(({ width, height }) => width < 1 && height > 10)
      .flatMap((stem) => {
        const sign = stem.cx < 12 ? 1 : -1
        return track(
          [stem],
          [
            { at: 0.37, x: sign * 1.45 },
            { at: 0.65, x: sign * -0.62 },
          ],
          { x: stem.cx, y: 12, radius: 6.2 }
        )
      })
  },
  "zodiac-leo"(drawing) {
    return track(
      drawing.filter(({ closed }) => !closed),
      [
        { at: 0.29, y: -1.5, x: -0.65 },
        { at: 0.58, y: 0.7, x: 0.38 },
      ],
      { x: 21, y: 18, radius: 7.1 }
    )
  },
  "zodiac-libra"(drawing) {
    return track(
      drawing.filter(({ height }) => height > 4),
      [
        { at: 0.28, rotate: -10, origin: [12, 13] },
        { at: 0.54, rotate: 9, origin: [12, 13] },
        { at: 0.74, rotate: -3, origin: [12, 13] },
      ],
      { x: 12, y: 8, radius: 17 }
    )
  },
  "zodiac-pisces"(drawing) {
    return drawing
      .filter(({ height }) => height > 12)
      .flatMap((fish) => {
        const sign = fish.cx < 12 ? 1 : -1
        return track(
          [fish],
          [
            { at: fish.cx < 12 ? 0.36 : 0.48, x: -1.4 * sign, y: -0.6 },
            { at: 0.69, x: 0.65 * sign, y: 0.38 },
          ],
          {
            x: fish.cx < 12 ? fish.x : fish.x + fish.width,
            y: 3.5,
            radius: 7.4,
          }
        )
      })
  },
  "zodiac-sagittarius"(drawing) {
    return track(
      drawing.filter(({ cy, height }) => cy < 11 || height > 15),
      [
        { at: 0.27, x: -1.55, y: 1.55 },
        { at: 0.49, x: 0.9, y: -0.9 },
        { at: 0.69, x: -0.35, y: 0.35 },
      ],
      { x: 21, y: 3, radius: 14 }
    )
  },
  "zodiac-scorpio"(drawing) {
    return track(
      drawing.filter(({ x, width }) => x + width > 18),
      [
        { at: 0.23, rotate: -12, origin: [15, 17] },
        { at: 0.53, x: 0.45, rotate: 15, origin: [15, 17] },
        { at: 0.76, rotate: -5, origin: [15, 17] },
      ],
      { x: 22, y: 17, radius: 9 }
    )
  },
  "zodiac-taurus"(drawing) {
    return track(
      drawing.filter(({ closed }) => !closed),
      [
        { at: 0.34, y: 1.05, scaleX: 0.8, origin: [12, 11] },
        { at: 0.59, y: -0.5, scaleX: 1.09, origin: [12, 11] },
      ],
      { x: 12, y: 3, radius: 18 }
    )
  },
  "zodiac-virgo"(drawing) {
    return track(
      drawing.filter(({ x, width }) => x + width > 19),
      [
        { at: 0.34, x: -1.65, y: -0.7, scaleY: 0.88, origin: [14, 15] },
        { at: 0.62, x: 0.52, y: 0.42, origin: [14, 15] },
      ],
      { x: 22, y: 15, radius: 10 }
    )
  },
}
