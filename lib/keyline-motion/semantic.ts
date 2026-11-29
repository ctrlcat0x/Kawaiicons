import type { PartMotion, PathPart, Pose } from "./types"

const size = (part: PathPart) => Math.hypot(part.width, part.height)
const route = (part: PathPart, poses: Pose[]): PartMotion => ({
  parts: [part.index],
  poses,
})
const local = (
  part: PathPart,
  x: number,
  y: number,
  poses: Pose[]
): PartMotion => ({
  ...route(part, poses),
  region: { x, y, radius: Math.max(3, size(part) * 0.6) },
})
const ordered = (parts: readonly PathPart[]) =>
  [...parts].sort((a, b) => size(b) - size(a))

export function semanticMotion(
  name: string,
  category: string,
  drawing: readonly PathPart[]
): readonly PartMotion[] {
  const shapes = ordered(drawing.filter((part) => !part.tint))
  const body = shapes[0] ?? drawing[0]
  if (!body) return []

  // Use the copy in the stroked or solid drawing, not the two-tone wash. Details
  // often share a compound path with the silhouette, so path index is not a layer.
  const details = shapes
    .slice(1)
    .filter((part) => size(part) < size(body) * 0.84)
  const indexed = (part: PathPart, at: number, pose: Omit<Pose, "at">) =>
    route(part, [{ at, ...pose }])
  if (name === "loader") {
    return [
      {
        parts: drawing.map(({ index }) => index),
        poses: [{ at: 0.56, rotate: 38, origin: [12, 12] }],
      },
    ]
  }
  if (name === "compass-off" || name === "refresh-cw-off") {
    const marks = drawing.filter(
      (part) =>
        size(part) > 2 &&
        !(part.stroke && !part.closed && part.width > 17 && part.height > 17)
    )
    const tip = marks.find(({ cx, cy }) => cx > 12 && cy < 12) ?? marks[0]
    if (tip)
      return [
        {
          parts: [tip.index],
          region: {
            x: tip.cx + tip.width * 0.2,
            y: tip.cy - tip.height * 0.25,
            radius: 6,
          },
          poses: [
            { at: 0.4, y: -1.15, x: 0.85 },
            { at: 0.65, y: 0.25 },
          ],
        },
      ]
  }
  if (name === "file-cog") {
    const badge = drawing.filter(
      ({ cy, cx, width }) => cy > 13 && cx > 11 && width < 14
    )
    if (badge.length)
      return [
        {
          parts: badge.map(({ index }) => index),
          poses: [
            {
              at: 0.57,
              rotate: 17,
              scaleX: 1.045,
              scaleY: 1.045,
              origin: [16, 18],
            },
          ],
        },
      ]
  }
  if (
    /\b(arrow|chevron|caret|upload|download)\b/.test(name) ||
    category === "Arrows"
  ) {
    const x = /\bright\b/.test(name) ? 1 : /\bleft\b/.test(name) ? -1 : 0
    const y = /\b(up|upload)\b/.test(name)
      ? -1
      : /\b(down|download)\b/.test(name)
        ? 1
        : 0
    if (x || y) {
      const lead = (part: PathPart) => part.cx * x + part.cy * y
      const target = [...shapes].sort((a, b) => lead(b) - lead(a))[0] ?? body
      const poses = [
        { at: 0.2, x: -x * 0.4, y: -y * 0.4 },
        { at: 0.62, x: x * 1.55, y: y * 1.55 },
      ]
      return [
        target === body
          ? local(
              body,
              body.cx + (x * body.width) / 2,
              body.cy + (y * body.height) / 2,
              poses
            )
          : route(target, poses),
      ]
    }
  }

  if (/\b(toggle|switch|slider|volume)\b/.test(name)) {
    const knob = details.find((part) => Math.abs(part.width - part.height) < 2)
    const vertical = body.height > body.width
    if (knob) {
      const direction = vertical
        ? Math.sign(body.cy - knob.cy)
        : Math.sign(body.cx - knob.cx)
      return [
        indexed(knob, 0.56, {
          x: vertical ? 0 : direction * 1.7 || 1.1,
          y: vertical ? direction * 1.7 || 1.1 : 0,
        }),
      ]
    }
  }

  if (/\b(bell|pendulum|alarm)\b/.test(name)) {
    const clapper = [...details].sort((a, b) => b.cy - a.cy)[0]
    if (clapper && clapper.cy > body.cy)
      return [
        route(clapper, [
          { at: 0.3, x: -1.05 },
          { at: 0.54, x: 1.1 },
          { at: 0.74, x: -0.45 },
        ]),
      ]
    return [
      local(body, body.cx, body.y + body.height, [
        { at: 0.36, x: -1.55 },
        { at: 0.61, x: 1.4 },
      ]),
    ]
  }

  if (
    /\b(gear|cog|settings|sync|refresh|loader|spinner|fan|compass|disc|wheel)\b/.test(
      name
    )
  ) {
    const rotor = details.find(
      (part) => Math.abs(part.width - part.height) > 0.65
    )
    return rotor
      ? [indexed(rotor, 0.54, { rotate: 17 })]
      : [
          local(body, body.x + body.width * 0.76, body.y + body.height * 0.26, [
            { at: 0.53, rotate: 12, origin: [body.cx, body.cy] },
          ]),
        ]
  }

  if (
    /\b(bar|signal|wifi|chart|wave|equalizer|list|menu)\b/.test(name) ||
    category === "Charts"
  ) {
    const bars = details.slice(0, 4).sort((a, b) => a.cx - b.cx || a.cy - b.cy)
    if (bars.length) {
      return bars.map((bar, i) =>
        indexed(bar, 0.39 + i * 0.095, {
          scaleY: 1.12,
          y: -0.6,
          origin: [bar.cx, bar.y + bar.height],
        })
      )
    }
    return [
      local(body, body.x + body.width * 0.68, body.y, [{ at: 0.49, y: -1.75 }]),
    ]
  }

  if (
    /\b(check|badge|circled|minus|plus|x|alert|sparkles|star|bolt|warning|wifi)\b/.test(
      name
    )
  ) {
    const mark = [...details]
      .sort((a, b) => size(a) - size(b))
      .find((part) => size(part) > 1.2)
    if (mark) {
      const parts = details.filter(
        (part) => Math.hypot(part.cx - mark.cx, part.cy - mark.cy) < 1.4
      )
      return [
        {
          parts: parts.map(({ index }) => index),
          poses: [
            {
              at: 0.58,
              scaleX: 1.12,
              scaleY: 1.12,
              y: -0.6,
              origin: [mark.cx, mark.cy],
            },
          ],
        },
      ]
    }
  }

  if (
    /\b(book|folder|file|document|inbox|mail|envelope|card|box|package)\b/.test(
      name
    ) ||
    category === "Files & Documents"
  ) {
    const flap = details.find((part) => part.cy < body.cy)
    if (flap)
      return [
        indexed(flap, 0.56, {
          y: -0.8,
          scaleY: 0.82,
          origin: [flap.cx, flap.y],
        }),
      ]
    return [
      local(body, body.x + body.width * 0.83, body.y + body.height * 0.12, [
        { at: 0.55, x: 0.75, y: -1.2 },
      ]),
    ]
  }

  if (
    /\b(lock|key|shield|door|window|camera|watch)\b/.test(name) ||
    category === "Security"
  ) {
    const latch = details.find((part) => part.cy < body.cy + 1)
    if (latch) return [indexed(latch, 0.53, { y: -0.9, rotate: -6 })]
    return [local(body, body.cx, body.y, [{ at: 0.55, x: 0.7, y: -1.35 }])]
  }

  if (
    /\b(eye|face|smile|frown|head|person|user)\b/.test(name) ||
    ["Emoji", "People", "Animals"].includes(category)
  ) {
    const marks = details
      .filter((part) => Math.abs(part.cy - body.cy) < body.height * 0.38)
      .slice(0, 3)
    if (marks.length)
      return marks.map((part) => indexed(part, 0.45, { scaleY: 0.48, y: 0.3 }))
    return [
      local(body, body.cx, body.y + body.height * 0.48, [
        { at: 0.47, y: 1.05 },
      ]),
    ]
  }

  if (
    ["Weather", "Nature", "Food & Drink", "Art", "Tools"].includes(category)
  ) {
    const loose = details.find((part) => part.cy < body.cy || part.cx > body.cx)
    if (loose)
      return [
        route(loose, [
          { at: 0.41, rotate: -7, y: -0.65 },
          { at: 0.72, rotate: 4 },
        ]),
      ]
    return [
      local(body, body.cx, body.y, [
        { at: 0.39, x: -1.15, y: -0.55 },
        { at: 0.69, x: 0.75 },
      ]),
    ]
  }

  if (["Transport", "Travel & Maps"].includes(category)) {
    const wheels = details.filter(
      (part) => part.cy > body.cy && Math.abs(part.width - part.height) < 2
    )
    if (wheels.length)
      return wheels
        .slice(0, 3)
        .map((part, i) => indexed(part, 0.48 + i * 0.06, { x: 0.75, y: -0.5 }))
    return [local(body, body.x + body.width, body.cy, [{ at: 0.56, x: 1.45 }])]
  }

  // Abstract silhouettes receive one elastic edge gesture. Keep their visual
  // center, overall size and neighboring contours still.
  const accent =
    details.find((part) => size(part) > 2 && !part.closed) ?? details[0]
  if (accent) return [indexed(accent, 0.54, { x: 0.85, y: -0.55 })]
  return [
    local(body, body.x + body.width * 0.76, body.y + body.height * 0.27, [
      { at: 0.53, x: 1.25, y: -1.25 },
    ]),
  ]
}
