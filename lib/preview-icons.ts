export const samples = [
  {
    name: "Folder",
    body: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
    detail: "",
  },
  {
    name: "Bell",
    body: "M6 10a6 6 0 1 1 12 0c0 4 1.5 5 2 7H4c.5-2 2-3 2-7Z",
    detail: "M10 20a2.3 2.3 0 0 0 4 0",
  },
  {
    name: "Lock",
    body: "M7 10h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z",
    detail: "M8 10V7a4 4 0 1 1 8 0v3m-4 4v2",
  },
  {
    name: "Mail",
    body: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
    detail: "m4 7 6.7 5.3a2 2 0 0 0 2.6 0L20 7",
  },
  {
    name: "Light bulb",
    body: "M9 16c0-1.4-.7-1.9-1.6-2.8a6 6 0 1 1 9.2 0c-.9.9-1.6 1.4-1.6 2.8Z",
    detail: "M9.5 20h5m-3.5 2h2",
  },
  {
    name: "Camera",
    body: "M5 7h3l1-2h6l1 2h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z",
    detail: "M12 10a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z",
  },
  {
    name: "Cart",
    body: "M5 7h15l-1.5 7h-12Z",
    detail: "M3 4h1.5L5 7m3 11h.01M17 18h.01",
  },
  {
    name: "Gift",
    body: "M4 10h16v3H4Zm1 3h14v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1Z",
    detail:
      "M12 10v10m0-10c-6 0-7-2-5-4 1.5-1.5 4 .5 5 4Zm0 0c6 0 7-2 5-4-1.5-1.5-4 .5-5 4Z",
  },
  {
    name: "Settings",
    body: "m10 3 4 0 .7 2.3 2 .9 2.1-.9 2 3.4-1.5 1.6v2.4l1.5 1.6-2 3.4-2.1-.9-2 .9L14 20h-4l-.7-2.3-2-.9-2.1.9-2-3.4 1.5-1.6v-2.4L3.2 8.7l2-3.4 2.1.9 2-.9Z",
    detail: "M12 9a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z",
  },
  {
    name: "Music",
    body: "M7 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm10-2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z",
    detail: "M9.5 17.5V6l10-2v11.5",
  },
  {
    name: "Trash",
    body: "M6 8h12l-.8 11a2 2 0 0 1-2 2H8.8a2 2 0 0 1-2-2Z",
    detail: "M4 8h16M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3m-5 4v5m4-5v5",
  },
  {
    name: "Home",
    body: "M3 10.5 12 3l9 7.5h-2v8.5a1 1 0 0 1-1 1h-4v-5h-4v5H6a1 1 0 0 1-1-1v-8.5Z",
    detail: "",
  },
  {
    name: "Microphone",
    body: "M12 3a3 3 0 0 1 3 3v5a3 3 0 1 1-6 0V6a3 3 0 0 1 3-3Z",
    detail: "M5 11a7 7 0 0 0 14 0m-7 7v3m-3 0h6",
  },
  {
    name: "Keypad",
    body: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z",
    detail: "M8 9h.01M12 9h.01M16 9h.01M8 14h.01M12 14h.01M16 14h.01",
  },
  {
    name: "Wi-Fi",
    body: "M11.25 19a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z",
    detail: "M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4.5 4.5 0 0 1 6 0",
  },
] as const

export const styles = ["Line", "Two-tone", "Solid"] as const
export type IconStyle = (typeof styles)[number]
export type Sample = (typeof samples)[number]

export function iconPaths(icon: Sample, style: IconStyle) {
  const bodyFill = style === "Line" ? "none" : "currentColor"
  return {
    bodyFill,
    opacity: style === "Two-tone" ? 0.2 : 1,
    cutout: style === "Solid" && icon.detail !== "",
  }
}

export function svgMarkup(icon: Sample, style: IconStyle, jsx = false) {
  const { bodyFill, opacity, cutout } = iconPaths(icon, style)
  const attr = (name: string) =>
    jsx
      ? name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
      : name
  const maskId = `kawaiicons-${icon.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-detail`
  const body =
    `  <path d="${icon.body}" fill="${bodyFill}" fill-opacity="${opacity}" />`.replace(
      "fill-opacity",
      attr("fill-opacity")
    )
  const detail = `  <path d="${icon.detail}" />`
  const geometry = cutout
    ? [
        "  <defs>",
        `    <mask id="${maskId}">`,
        '      <rect width="24" height="24" fill="white" stroke="none" />',
        `      <path d="${icon.detail}" stroke="black" />`,
        "    </mask>",
        `    <mask id="${maskId}-outside">`,
        '      <rect width="24" height="24" fill="white" stroke="none" />',
        `      <path d="${icon.body}" fill="black" stroke="black" />`,
        "    </mask>",
        "  </defs>",
        `  <g mask="url(#${maskId})">`,
        `  ${body}`,
        "  </g>",
        `  <path d="${icon.detail}" mask="url(#${maskId}-outside)" />`,
      ]
    : [body, ...(icon.detail ? [detail] : [])]
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"',
    `  fill="none" stroke="currentColor" ${attr("stroke-width")}="1.65"`,
    `  ${attr("stroke-linecap")}="round" ${attr("stroke-linejoin")}="round" aria-hidden="true">`,
    ...geometry,
    "</svg>",
  ].join("\n")
}
