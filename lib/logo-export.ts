export const logoFormats = [
  { key: "svg", label: "SVG", language: "xml", extension: "svg" },
  { key: "react", label: "React", language: "tsx", extension: "tsx" },
  { key: "svelte", label: "Svelte", language: "html", extension: "svelte" },
] as const

export type LogoFormat = (typeof logoFormats)[number]["key"]

export async function fetchLogoSvg(href: string, signal?: AbortSignal) {
  const response = await fetch(href, { signal })
  if (!response.ok) throw new Error("SVG unavailable")
  return response.text()
}

export function logoComponentName(file: string) {
  return `Logo${file
    .replace(/\.svg$/i, "")
    .replace(/[a-z0-9]+/gi, (part) => part[0].toUpperCase() + part.slice(1))
    .replace(/[^a-z0-9]/gi, "")}`
}

const reactAttribute = (name: string) => {
  if (name === "class") return "className"
  if (name === "tabindex") return "tabIndex"
  if (/^(data|aria)-/.test(name)) return name
  return name.replace(/[-:]([a-z])/g, (_, letter: string) =>
    letter.toUpperCase()
  )
}

function reactStyle(value: string) {
  const style = document.createElement("span").style
  style.cssText = value
  return JSON.stringify(
    Object.fromEntries(
      Array.from(style, (name) => [
        name.startsWith("--")
          ? name
          : reactAttribute(name.replace(/^-ms-/, "ms-")),
        style.getPropertyValue(name).trim(),
      ])
    )
  )
}

function renderElement(
  element: Element,
  format: "react" | "svelte",
  depth = 0
): string {
  const pad = "  ".repeat(depth)
  const name = element.localName
  const react = format === "react"
  if (name === "style" && !react)
    return `{@html ${JSON.stringify(new XMLSerializer().serializeToString(element))}}`

  const attributes = Array.from(element.attributes, ({ name, value }) => {
    if (react) {
      const key = reactAttribute(name)
      return name === "style"
        ? `${key}={${reactStyle(value)}}`
        : `${key}={${JSON.stringify(value)}}`
    }
    return `${name}={${JSON.stringify(value)}}`
  })
  if (depth === 0) attributes.push("{...props}")
  const open = [name, ...attributes].join(" ")
  const children = Array.from(element.childNodes).filter(
    (node) =>
      node.nodeType === Node.ELEMENT_NODE ||
      ((node.nodeType === Node.TEXT_NODE ||
        node.nodeType === Node.CDATA_SECTION_NODE) &&
        (node.nodeValue?.trim() || name === "text" || name === "tspan"))
  )
  if (!children.length) return `<${open} />`

  const content = children.map((node) => {
    if (node.nodeType === Node.ELEMENT_NODE)
      return renderElement(node as Element, format, depth + 1)
    return `{${JSON.stringify(node.nodeValue)}}`
  })
  if (
    !children.some((node) => node.nodeType === Node.ELEMENT_NODE) ||
    name === "text" ||
    name === "tspan"
  )
    return `<${open}>${content.join("")}</${name}>`

  return `<${open}>\n${content.map((child) => `${pad}  ${child}`).join("\n")}\n${pad}</${name}>`
}

export function formatLogoSvg(svg: string, file: string, format: LogoFormat) {
  if (format === "svg") return svg
  const { documentElement: root } = new DOMParser().parseFromString(
    svg,
    "image/svg+xml"
  )
  if (root.localName !== "svg") throw new Error("Invalid SVG")
  const markup = renderElement(root, format)
  if (format === "svelte")
    return `<script lang="ts">\n  import type { SVGAttributes } from "svelte/elements"\n\n  const props: SVGAttributes<SVGSVGElement> = $props()\n</script>\n\n${markup}`
  return `import type { SVGProps } from "react"\n\nexport default function ${logoComponentName(file)}(props: SVGProps<SVGSVGElement>) {\n  return (\n${markup
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n")}\n  )\n}`
}
