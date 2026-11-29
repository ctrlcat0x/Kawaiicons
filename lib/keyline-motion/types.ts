export type PathPart = {
  index: number
  path: number
  contour: number
  x: number
  y: number
  width: number
  height: number
  cx: number
  cy: number
  closed: boolean
  fill: boolean
  stroke: boolean
  tint: boolean
}

export type Pose = {
  at: number
  x?: number
  y?: number
  rotate?: number
  scaleX?: number
  scaleY?: number
  origin?: readonly [number, number]
}

export type PartMotion = {
  parts: readonly number[]
  poses: readonly Pose[]
  // Weight a local region of a contour without detaching it from its neighbors.
  region?: { x: number; y: number; radius: number }
}

export type MotionSet = Readonly<
  Record<string, (drawing: readonly PathPart[]) => readonly PartMotion[]>
>
