import type { MotionSet, PartMotion, PathPart } from "./types"

function fallingRain(
  parts: readonly PathPart[],
  sideways = false
): PartMotion[] {
  const drops = parts.filter(
    (part) => part.cy > 17 && part.width < 3 && part.height < 7 && !part.closed
  )
  return drops
    .sort((a, b) => a.cx - b.cx)
    .map((part, order) => {
      const delay = order * 0.075
      const clearance = 23.5 - part.y - part.height
      const fall = Math.min(1.05, Math.max(0.35, clearance))
      return {
        parts: [part.index],
        poses: [
          { at: 0.18 + delay, y: -1.18, x: sideways ? 0.58 : 0, scaleY: 0.75 },
          {
            at: 0.47 + delay,
            y: fall,
            x: sideways ? -0.7 : 0,
            scaleY: clearance < 1 ? 1.02 : 1.18,
          },
        ],
      }
    })
}

function strike(parts: readonly PathPart[]): PartMotion[] {
  return parts
    .filter(
      (part) =>
        part.cy > 15 && part.width > 2 && part.width < 8 && part.height > 4
    )
    .map((part) => ({
      parts: [part.index],
      region: { x: part.cx, y: part.y + part.height - 0.4, radius: 9 },
      poses: [
        { at: 0.2, y: -1, x: 0.2 },
        { at: 0.36, y: 1.45, x: -0.65 },
        { at: 0.5, y: 0.25, x: -0.13 },
        { at: 0.65, y: 0.8, x: -0.37 },
      ],
    }))
}

export const weatherMotions: MotionSet = {
  cloud: (parts) => [
    {
      parts: parts.map((part) => part.index),
      region: { x: 12, y: 6.5, radius: 12 },
      poses: [
        { at: 0.28, x: -0.5, y: 0.5 },
        { at: 0.64, x: 1.35, y: -1.35 },
      ],
    },
  ],
  clouds: (parts) => [
    {
      parts: parts
        .filter((part) => part.cx > 15 && part.cy < 11)
        .map((part) => part.index),
      region: { x: 17, y: 6, radius: 9 },
      poses: [
        { at: 0.24, x: -0.55, y: 0.22 },
        { at: 0.64, x: 1.8, y: -0.72 },
      ],
    },
  ],
  "cloud-drizzle": (parts) => fallingRain(parts),
  "cloud-fog": (parts) =>
    parts
      .filter((part) => part.cy > 15 && part.height < 1 && part.width > 3)
      .sort((a, b) => a.cy - b.cy || a.cx - b.cx)
      .map((part, order) => ({
        parts: [part.index],
        poses: [
          {
            at: 0.24 + order * 0.04,
            x: part.cy > 18 ? 0.65 : -0.65,
            scaleX: 0.93,
          },
          {
            at: 0.57 + order * 0.05,
            x: part.cy > 18 ? -1.65 : 1.4,
            scaleX: 1.06,
          },
        ],
      })),
  "cloud-hail": (parts) =>
    parts
      .filter((part) => part.cy > 16 && part.closed && part.width < 5)
      .sort((a, b) => a.cy - b.cy || a.cx - b.cx)
      .map((part, i) => ({
        parts: [part.index],
        poses: [
          { at: 0.22 + i * 0.064, y: -1.3 },
          { at: 0.42 + i * 0.064, y: 0.75, scaleX: 1.16, scaleY: 0.8 },
          { at: 0.56 + i * 0.064, y: -0.55 },
        ],
      })),
  "cloud-lightning": strike,
  "cloud-lightning-rain": (parts) => [...strike(parts), ...fallingRain(parts)],
  "cloud-moon-lightning": strike,
  "cloud-moon-rain": (parts) => fallingRain(parts),
  "cloud-rain": (parts) => fallingRain(parts),
  "cloud-rain-heavy": (parts) => fallingRain(parts),
  "cloud-rain-wind": (parts) => fallingRain(parts, true),
  "cloud-sleet": (parts) => [
    ...fallingRain(parts),
    ...parts
      .filter((part) => part.cy > 17 && part.closed && part.width < 4)
      .map((part) => ({
        parts: [part.index],
        poses: [
          { at: 0.28, y: -1.25 },
          { at: 0.56, y: 0.65, scaleX: 1.15, scaleY: 0.82 },
          { at: 0.72, y: -0.5 },
        ],
      })),
  ],
  "cloud-snow": (parts) => [
    {
      parts: parts
        .filter((part) => part.cy > 14 && part.width < 5)
        .map((part) => part.index),
      poses: [
        { at: 0.24, y: -0.65, x: -0.55, rotate: -9, origin: [12, 17.5] },
        { at: 0.65, y: 1.25, x: 0.75, rotate: 14, origin: [12, 17.5] },
      ],
    },
  ],
  "cloud-sun-lightning": strike,
  "cloud-sun-rain": (parts) => fallingRain(parts),
  snowflake: (parts) => [
    {
      parts: parts.map((part) => part.index),
      poses: [
        { at: 0.25, rotate: -6, x: -0.45, y: -0.65, origin: [12, 12] },
        { at: 0.65, rotate: 18, x: 0.6, y: 0.8, origin: [12, 12] },
      ],
    },
  ],
  wind: (parts) =>
    [...parts]
      .sort((a, b) => a.cy - b.cy)
      .map((part, i) => ({
        parts: [part.index],
        region: { x: part.x + part.width * 0.74, y: part.cy, radius: 12 },
        poses: [
          { at: 0.18 + i * 0.07, x: -0.8, scaleY: 0.8 },
          { at: 0.51 + i * 0.07, x: 2.15, scaleY: 1.12 },
        ],
      })),
  zap: (parts) => [
    {
      parts: parts.map((part) => part.index),
      region: { x: 9, y: 20, radius: 12 },
      poses: [
        { at: 0.2, x: 0.55, y: -1.1 },
        { at: 0.36, x: -1.35, y: 2.2 },
        { at: 0.48, x: -0.2, y: 0.3 },
        { at: 0.6, x: -0.5, y: 0.85 },
      ],
    },
  ],
  "zap-off": (parts) => [
    {
      parts: parts
        .filter((part) => part.width > 18 && part.height > 18)
        .map((part) => part.index),
      poses: [
        { at: 0.22, scaleX: 0.93, scaleY: 0.93 },
        { at: 0.49, scaleX: 1.045, scaleY: 1.045 },
      ],
    },
  ],
}
