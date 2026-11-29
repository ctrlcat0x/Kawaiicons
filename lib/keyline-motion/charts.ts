import type { MotionSet, PartMotion, PathPart, Pose } from "./types"

type Drawing = readonly PathPart[]
type Point = NonNullable<Pose["origin"]>

const track = (
  pieces: Drawing,
  poses: readonly Pose[],
  region?: PartMotion["region"]
): PartMotion[] =>
  pieces.length
    ? [{ parts: pieces.map(({ index }) => index), poses, region }]
    : []

const data = (drawing: Drawing) =>
  drawing.filter(({ width, height }) => width < 16 || height < 16)

function bars(
  horizontal: boolean,
  fromFarEdge: boolean,
  centers: readonly number[],
  centered = false
) {
  return (drawing: Drawing) => {
    const plot = data(drawing)
    return centers.flatMap((center, index) => {
      const position = horizontal ? "cy" : "cx"
      const parts = plot.filter(
        (part) => Math.abs(part[position] - center) < 1.6
      )
      const origin: Point = horizontal
        ? [
            centered
              ? 14
              : fromFarEdge
                ? Math.max(...parts.map((p) => p.x + p.width))
                : Math.min(...parts.map((p) => p.x)),
            center,
          ]
        : [
            center,
            fromFarEdge
              ? Math.max(...parts.map((p) => p.y + p.height))
              : Math.min(...parts.map((p) => p.y)),
          ]
      const scale = horizontal ? "scaleX" : "scaleY"
      return track(parts, [
        { at: 0.25 + index * 0.056, [scale]: 0.7, origin },
        { at: 0.59 + index * 0.044, [scale]: 0.95, origin },
      ])
    })
  }
}

function flex(
  parts: Drawing,
  x: number,
  y: number,
  distance: number,
  radius = 6,
  drift = 0
) {
  return track(
    parts,
    [
      { at: 0.2, x: -drift * 0.24, y: -distance * 0.22 },
      { at: 0.49, x: drift, y: distance },
      { at: 0.72, x: -drift * 0.13, y: -distance * 0.15 },
    ],
    { x, y, radius }
  )
}

function trend(x: number, y: number, distance: number, radius = 7) {
  return (drawing: Drawing) => flex(data(drawing), x, y, distance, radius)
}

function activity(square: boolean) {
  return (drawing: Drawing) => {
    const wave = square ? data(drawing) : drawing
    return flex(wave, square ? 10 : 9, square ? 9 : 5, square ? -1.6 : -2.1, 6)
  }
}

function bubbles(points: readonly Point[], amplitude: number) {
  return (drawing: Drawing) =>
    points.flatMap(([x, y], index) =>
      track(
        drawing.filter(
          (part) =>
            part.closed &&
            part.width < 9 &&
            part.height < 9 &&
            Math.abs(part.cx - x) < 0.65 &&
            Math.abs(part.cy - y) < 0.65
        ),
        [
          {
            at: 0.2 + index * 0.05,
            scaleX: 1 - amplitude * 0.35,
            scaleY: 1 - amplitude * 0.35,
            origin: [x, y],
          },
          {
            at: 0.42 + index * 0.06,
            scaleX: 1 + amplitude,
            scaleY: 1 + amplitude,
            origin: [x, y],
          },
          {
            at: 0.68 + index * 0.043,
            scaleX: 0.98,
            scaleY: 0.98,
            origin: [x, y],
          },
        ]
      )
    )
}

function gauge(direction: "center" | "high" | "low") {
  return (drawing: Drawing) => {
    const needle = drawing.filter(({ width, height, x, y }) =>
      direction === "center"
        ? width <= 4.1 &&
          height >= 4.8 &&
          height <= 8.1 &&
          x >= 9.9 &&
          x <= 12.1 &&
          y >= 5 &&
          y <= 7.1
        : width >= 3.4 &&
          width <= 7.8 &&
          height >= 3.4 &&
          height <= 7.8 &&
          y >= 6.4 &&
          y <= 9 &&
          (direction === "high" ? x >= 9.8 && x <= 12.1 : x >= 6.4 && x <= 9)
    )
    const angle = direction === "low" ? -20 : 20
    const origin: Point = [12, 12]
    return track(needle, [
      { at: 0.19, rotate: -angle * 0.25, origin },
      { at: 0.46, rotate: angle, origin },
      { at: 0.68, rotate: -angle * 0.21, origin },
    ])
  }
}

const vertical = [4, 12, 20]
const horizontal = [4, 12, 20]
const rising = bars(false, true, vertical)
const falling = bars(false, false, vertical)
const fromLeft = bars(true, false, horizontal)
const fromRight = bars(true, true, horizontal)
const horizontalStacks = bars(true, false, [7, 15])
const columnStacks = bars(false, true, [10, 18])

export const chartMotions: MotionSet = {
  activity: activity(false),
  "bar-chart": rising,
  "bar-chart-2": rising,
  "bar-chart-2-down": falling,
  "bar-chart-2-horizontal-end": fromRight,
  "bar-chart-2-horizontal-start": fromLeft,
  "bar-chart-down": falling,
  "bar-chart-horizontal-end": fromRight,
  "bar-chart-horizontal-start": fromLeft,
  "bars-progress": (drawing) =>
    [6, 18].flatMap((y, index) =>
      track(
        drawing.filter((p) => Math.abs(p.cy - y) < 1 && p.width < 15),
        [
          { at: 0.24 + index * 0.08, x: -1.15 },
          { at: 0.5 + index * 0.08, x: 1.3 },
        ]
      )
    ),
  "chart-area": trend(16, 8, -2.35),
  "chart-area-stacked": (drawing) => flex(drawing, 13, 8, -2, 8),
  "chart-bar": bars(true, false, [7, 12, 17]),
  "chart-bar-big": horizontalStacks,
  "chart-bar-stacked": horizontalStacks,
  "chart-bullet": (drawing) =>
    track(
      data(drawing).filter((p) => p.width > 5),
      [
        { at: 0.24, scaleX: 0.83, origin: [6, 12] },
        { at: 0.52, scaleX: 0.95, origin: [6, 12] },
      ]
    ),
  "chart-candlestick": bars(false, true, [9, 17]),
  "chart-column": bars(false, true, [8, 13, 18]),
  "chart-column-big": columnStacks,
  "chart-column-stacked": columnStacks,
  "chart-diagram": (drawing) =>
    [6.5, 17.5].flatMap((x, index) =>
      track(
        drawing.filter((p) => p.closed && p.cy > 17 && Math.abs(p.cx - x) < 1),
        [
          { at: 0.28 + index * 0.08, scaleY: 0.69, origin: [x, 16] },
          { at: 0.53 + index * 0.08, scaleY: 1.04, origin: [x, 16] },
        ]
      )
    ),
  "chart-forecast": (drawing) =>
    [...drawing]
      .filter((p) => p.closed && p.width < 4 && p.height < 4)
      .sort((a, b) => a.cx - b.cx)
      .flatMap((p, index) =>
        track(
          [p],
          [
            {
              at: 0.24 + index * 0.09,
              x: -1.2,
              y: 1.2,
              scaleX: 0.63,
              scaleY: 0.63,
              origin: [p.cx, p.cy],
            },
            { at: 0.52 + index * 0.1, x: 0.7, y: -0.7 },
          ]
        )
      ),
  "chart-funnel": bars(true, false, [7, 12, 17], true),
  "chart-gantt": bars(true, false, [7, 12, 17]),
  "chart-line": trend(18, 7, -2.05),
  "chart-line-decreasing": trend(18, 15, 2.15),
  "chart-line-down": trend(20, 14, 2.25),
  "chart-line-increasing": trend(18, 8, -2.15),
  "chart-line-up": trend(20, 9, -2.25),
  "chart-network": bubbles(
    [
      [9, 7],
      [11, 15],
      [19, 13],
    ],
    0.28
  ),
  "chart-no-axes-combined": (drawing) =>
    bars(false, true, [4, 8, 12, 16, 20])(drawing.filter((p) => p.width < 4)),
  "chart-pie": (drawing) =>
    track(
      drawing.filter((p) => p.closed && p.cx > 15 && p.cy < 8),
      [
        { at: 0.24, x: -0.36, y: 0.36 },
        { at: 0.48, x: 0.95, y: -0.95 },
        { at: 0.72, x: -0.12, y: 0.12 },
      ]
    ),
  "chart-pyramid": (drawing) =>
    track(
      drawing.filter((p) => p.height < 5),
      [
        { at: 0.27, scaleX: 0.87, origin: [12, 12] },
        { at: 0.52, scaleX: 0.93, origin: [12, 12] },
      ]
    ),
  "chart-scatter": bubbles(
    [
      [8, 16],
      [11, 7],
      [13, 12],
      [18, 13],
      [19, 7],
    ],
    0.4
  ),
  "chart-scatter-3d": bubbles(
    [
      [13, 5],
      [14, 11],
      [19, 8],
    ],
    0.35
  ),
  "chart-scatter-bubble": bubbles(
    [
      [9, 14],
      [17, 6],
      [18, 15],
    ],
    0.22
  ),
  "chart-spline": trend(17, 8, -2.1),
  "chart-stock-down": trend(16, 14, 2, 5.5),
  "chart-stock-up": trend(16, 9, -2, 5.5),
  "chart-tree-map": (drawing) => flex(data(drawing), 11, 11, 0, 9, 1.9),
  "chart-waterfall": bars(false, true, [7, 11, 15, 19]),
  gauge: gauge("center"),
  "gauge-alert": gauge("center"),
  "gauge-dashed-half": gauge("center"),
  "gauge-high": gauge("high"),
  "gauge-low": gauge("low"),
  "square-activity": activity(true),
  "target-arrow": (drawing) =>
    flex(
      drawing.filter((p) => p.width < 10 && p.height < 10),
      17,
      6,
      1.1,
      13,
      -1.1
    ),
  "trending-down": trend(20, 16, 2.25),
  "trending-up": trend(20, 8, -2.25),
  "trending-up-down": (drawing) => [
    ...flex(
      drawing.filter((p) => p.cy < 12),
      20,
      3,
      -1.5
    ),
    ...flex(
      drawing.filter((p) => p.cy > 13),
      20,
      21,
      1.5
    ),
  ],
}
