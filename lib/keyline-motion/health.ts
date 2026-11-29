import type { MotionSet } from "./types"

export const healthMotions: MotionSet = {
  bandage: (parts) => {
    // Stretch the gauze, retaining the adhesive silhouette.
    const gauze = parts.filter((p) => p.width < 16)
    return gauze.map((p) => ({
      parts: [p.index],
      poses: [
        { at: 0.26, scaleX: 0.96, scaleY: 0.96 },
        { at: 0.58, scaleX: 1.13, scaleY: 1.13 },
      ],
    }))
  },
  "blood-pressure": (parts) => {
    // The cuff tightens; the uncoupled tube tip follows a beat later.
    const cuff = parts.filter((p) => p.cy < 12 && p.height > 9)
    const hose = parts.filter((p) => p.cy > 15)
    if (!cuff.length || !hose.length) {
      // The solid drawing combines cuff and hose in one contour.
      return [
        {
          parts: parts.map((p) => p.index),
          region: { x: 15, y: 8, radius: 11 },
          poses: [
            { at: 0.28, scaleX: 0.91, scaleY: 1.04, origin: [14, 4] },
            { at: 0.58, scaleX: 1.19, scaleY: 1.08, origin: [14, 4] },
          ],
        },
      ]
    }
    return [
      {
        parts: cuff.map((p) => p.index),
        poses: [
          { at: 0.26, scaleX: 0.94, origin: [14, 4] },
          { at: 0.55, scaleX: 1.065, scaleY: 1.04, origin: [14, 4] },
        ],
      },
      {
        parts: hose.map((p) => p.index),
        poses: [
          { at: 0.35, y: -0.35, rotate: -3, origin: [7, 14] },
          { at: 0.67, y: 0.18, rotate: 3, origin: [7, 14] },
        ],
      },
    ]
  },
  bone: (parts) => [
    {
      parts: parts.map((p) => p.index),
      region: { x: 18, y: 6, radius: 15 },
      poses: [
        { at: 0.24, rotate: -3, origin: [7, 17] },
        { at: 0.54, rotate: 9.5, origin: [7, 17] },
        { at: 0.78, rotate: -1.25, origin: [7, 17] },
      ],
    },
  ],
  "bone-fractured": (parts) => {
    const ends = parts.filter((p) => p.width > 4)
    const chips = parts.filter((p) => p.width <= 4)
    return [
      ...[true, false].map((upper) => ({
        parts: ends.filter((p) => p.cy < 12 === upper).map((p) => p.index),
        poses: [
          { at: 0.22, x: upper ? -0.3 : 0.3, y: upper ? 0.3 : -0.3 },
          {
            at: 0.52,
            x: upper ? 0.7 : -0.7,
            y: upper ? -0.7 : 0.7,
            rotate: upper ? 4 : -4,
          },
        ],
      })),
      ...chips.map((p) => ({
        parts: [p.index],
        poses: [
          { at: 0.54, x: p.cx < 12 ? -0.7 : 0.7, y: p.cy < 12 ? -0.65 : 0.65 },
        ],
      })),
    ]
  },
  brain: (parts) =>
    parts
      .filter((p) => p.width > 0.6 && p.width < 5.5 && p.height > 0.5)
      .map((p) => ({
        parts: [p.index],
        poses: [
          { at: 0.18 + p.cy * 0.012, scaleX: 0.91, scaleY: 0.93 },
          { at: 0.41 + p.cy * 0.012, scaleX: 1.16, scaleY: 1.14 },
        ],
      })),
  "brain-side": (parts) =>
    parts
      .filter(
        (p) =>
          p.cx < 14 && p.cy > 7.5 && p.cy < 16 && p.width > 1 && p.width < 6
      )
      .map((p) => ({
        parts: [p.index],
        poses: [
          { at: 0.2 + p.cx * 0.009, scaleX: 0.9, scaleY: 0.95 },
          { at: 0.45 + p.cx * 0.009, x: 0.35, scaleX: 1.13, scaleY: 1.1 },
        ],
      })),
  "briefcase-medical": (parts) => [
    {
      parts: parts
        .filter((p) => p.cy > 10 && p.width > 6 && p.width < 11)
        .map((p) => p.index),
      poses: [
        { at: 0.22, scaleX: 0.94, scaleY: 0.94 },
        { at: 0.52, scaleX: 1.17, scaleY: 1.17 },
        { at: 0.74, scaleX: 0.99, scaleY: 0.99 },
      ],
    },
  ],
  cigarette: (parts) =>
    parts
      .filter((p) => p.cy < 13)
      .map((p) => ({
        parts: [p.index],
        poses: [
          { at: 0.21, x: -0.22, y: 0.2 },
          { at: 0.58, x: 0.7, y: -0.65, rotate: 4 },
        ],
      })),
  "cigarette-off": (parts) => [
    {
      // The strike-through lands; the blocked smoke stays still.
      parts: parts
        .filter((p) => p.width > 18 && p.height > 18)
        .map((p) => p.index),
      poses: [
        { at: 0.21, scaleX: 0.93, scaleY: 0.93 },
        { at: 0.49, scaleX: 1.04, scaleY: 1.04 },
      ],
    },
  ],
  "ear-listen": (parts) =>
    parts
      .filter((p) => p.cx < 8 || p.cx > 19)
      .map((p) => ({
        parts: [p.index],
        poses: [
          {
            at: p.cx > 19 ? 0.29 : 0.22,
            x: p.cx > 19 ? -0.28 : 0.24,
            scaleX: 0.95,
            scaleY: 0.95,
          },
          {
            at: p.cx > 19 ? 0.59 : 0.5,
            x: p.cx > 19 ? 0.55 : -0.47,
            scaleX: 1.08,
            scaleY: 1.08,
          },
        ],
      })),
  "ear-waveform": (parts) =>
    parts
      .filter((p) => p.cx > 11 && p.cy > 15 && p.width < 3)
      .map((p) => ({
        parts: [p.index],
        poses: [
          { at: 0.22 + (p.cx - 12) * 0.014, scaleY: 0.72 },
          {
            at: 0.48 + (p.cx - 12) * 0.014,
            scaleY: p.height > 5 ? 1.28 : 1.46,
          },
        ],
      })),
  facemask: (parts) => {
    const folds = parts.filter((p) => p.width < 4 && Math.abs(p.cx - 12) < 2)
    const panel = parts.filter((p) => p.width > 9 && p.width < 15 && p.cy > 11)
    return [
      {
        parts: panel.map((p) => p.index),
        poses: [
          { at: 0.24, scaleY: 0.96, origin: [12, 8.5] as const },
          { at: 0.6, scaleY: 1.09, origin: [12, 8.5] as const },
        ],
      },
      {
        parts: folds.map((p) => p.index),
        poses: [
          { at: 0.27, scaleY: 0.87 },
          { at: 0.62, y: 0.36, scaleY: 1.29 },
        ],
      },
    ].filter((track) => track.parts.length)
  },
  "heart-pulse": (parts) => [
    {
      // The ECG gets two distinct beats; the heart outline is the frame.
      parts: parts
        .filter((p) => p.width < 20.5 && p.height < 12)
        .map((p) => p.index),
      poses: [
        { at: 0.21, scaleY: 0.9, origin: [12, 11] },
        { at: 0.33, scaleY: 1.2, origin: [12, 11] },
        { at: 0.47, scaleY: 1, origin: [12, 11] },
        { at: 0.6, scaleY: 1.12, origin: [12, 11] },
      ],
    },
  ],
  "iv-bag": (parts) => {
    const marks = parts.filter(
      (p) => Math.abs(p.cx - 12) < 1 && p.cy < 8 && p.width < 5
    )
    return [
      {
        parts: marks.map((p) => p.index),
        poses: [
          { at: 0.24, y: -0.4, scaleX: 1.07, scaleY: 0.94 },
          { at: 0.63, y: 1.93, scaleX: 0.86, scaleY: 1.23 },
        ],
      },
    ]
  },
  lungs: (parts) =>
    [true, false].map((left) => {
      const lobe = parts.filter((p) => p.cy > 12 && p.cx < 12 === left)
      return {
        parts: lobe.map((p) => p.index),
        poses: [
          {
            at: 0.21,
            scaleX: 0.96,
            scaleY: 0.975,
            origin: [left ? 9 : 15, 10],
          },
          { at: 0.63, scaleX: 1.13, scaleY: 1.07, origin: [left ? 9 : 15, 10] },
        ],
      }
    }),
  pill: (parts) => [
    {
      // The split capsule twists about its seam, while the outer capsule stays put.
      parts: parts.filter((p) => p.width < 16).map((p) => p.index),
      poses: [
        { at: 0.24, rotate: -4, origin: [12, 12] },
        { at: 0.56, rotate: 7, origin: [12, 12] },
      ],
    },
  ],
  "pill-bottle": (parts) => [
    {
      parts: parts.filter((p) => p.cy < 8 && p.width > 11).map((p) => p.index),
      poses: [
        { at: 0.23, y: 0.25, scaleX: 0.98 },
        { at: 0.56, y: -1.25, scaleX: 1.045 },
      ],
    },
  ],
  stethoscope: (parts) => {
    const diaphragm = parts.filter((p) => p.cx > 17 && p.cy > 10 && p.width < 8)
    const cable = parts.filter((p) => p.cy > 16 && p.width > 8)
    if (!diaphragm.length) {
      // In solid, the diaphragm is continuous with the hose.
      return [
        {
          parts: parts.map((p) => p.index),
          region: { x: 20, y: 15, radius: 13 },
          poses: [
            { at: 0.26, rotate: -4, origin: [9, 15] },
            { at: 0.6, rotate: 7.5, origin: [9, 15] },
          ],
        },
      ]
    }
    return [
      {
        parts: [...diaphragm, ...cable].map((p) => p.index),
        poses: [
          { at: 0.23, rotate: -4, origin: [9, 15] },
          { at: 0.59, rotate: 6, origin: [9, 15] },
          { at: 0.76, rotate: -0.8, origin: [9, 15] },
        ],
      },
    ]
  },
  syringe: (parts) => {
    const plunger = [
      { at: 0.22, x: 0.72, y: -0.72 },
      { at: 0.5, x: -1.52, y: 1.52 },
      { at: 0.65, x: -1.39, y: 1.39 },
    ]
    return [
      {
        parts: parts
          .filter((p) => p.cx > 17 && p.cy < 6.5 && p.width < 6)
          .map((p) => p.index),
        poses: plunger,
      },
      {
        parts: parts
          .filter((p) => p.cx > 14 && p.cx < 17 && p.cy < 8 && p.width < 8)
          .map((p) => p.index),
        region: { x: 19, y: 5, radius: 6 },
        poses: plunger,
      },
    ]
  },
  wheelchair: (parts) => [
    {
      parts: parts
        .filter((p) => p.cx < 12 && p.cy > 12 && p.width > 6)
        .map((p) => p.index),
      poses: [
        { at: 0.22, rotate: -5, origin: [11, 15] },
        { at: 0.61, rotate: 16, origin: [11, 15] },
      ],
    },
  ],
}
