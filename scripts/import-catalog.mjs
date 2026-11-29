import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { basename, join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { gzipSync } from "node:zlib"
import { DOMParser, XMLSerializer } from "@xmldom/xmldom"
import { buildIconMotion } from "./import-catalog-motion.mjs"

const referenceDirectory = process.argv[2]
if (!referenceDirectory)
  throw new Error(
    'Usage: bun scripts/import-catalog.mjs "<reference directory>"'
  )

const refs = resolve(referenceDirectory)
const output = resolve(import.meta.dir, "../data/catalog")
const read = (file) => readFileSync(file, "utf8")
const json = (file) => JSON.parse(read(file))
const load = (...parts) => import(pathToFileURL(join(refs, ...parts)).href)
const files = (dir, extension) =>
  readdirSync(dir)
    .filter((file) => file.endsWith(extension))
    .sort()
const parser = new DOMParser({ onError() {} })
const serializer = new XMLSerializer()
const activeElements = new Set([
  "script",
  "foreignobject",
  "iframe",
  "object",
  "embed",
  "a",
  "animate",
  "animatemotion",
  "animatetransform",
  "set",
])
const safeResource =
  /^(?:#[\w:.-]+|data:image\/(?:png|jpeg|gif|webp);base64,[\w+/=\s]+)$/i
const unsafeCss = (css) =>
  /@import|\\/i.test(css) ||
  [...css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)].some(
    (match) => !safeResource.test(match[1].trim())
  )

function staticLogo(svg, filename) {
  const root = parser.parseFromString(svg, "image/svg+xml").documentElement
  if (!root || root.localName !== "svg")
    throw new Error(`Invalid SVG: ${filename}`)

  for (const element of [root, ...Array.from(root.getElementsByTagName("*"))]) {
    const name = element.localName.toLowerCase()
    if (
      activeElements.has(name) ||
      (name === "style" && unsafeCss(element.textContent))
    ) {
      if (name === "a") {
        while (element.firstChild)
          element.parentNode.insertBefore(element.firstChild, element)
      }
      element.parentNode.removeChild(element)
      continue
    }

    for (const attr of Array.from(element.attributes)) {
      const key = attr.localName.toLowerCase()
      if (
        key.startsWith("on") ||
        key === "base" ||
        (["href", "src"].includes(key) &&
          !safeResource.test(attr.value.trim())) ||
        ((key === "style" || /url\(/i.test(attr.value)) &&
          unsafeCss(attr.value))
      ) {
        element.removeAttributeNode(attr)
      }
    }
  }
  if (!root.getAttribute("xmlns"))
    root.setAttribute("xmlns", "http://www.w3.org/2000/svg")
  return serializer.serializeToString(root)
}

function writePack(name, assets) {
  writeFileSync(
    join(output, `${name}.json.gz`),
    gzipSync(JSON.stringify(assets))
  )
}

const keylineRoot = join(refs, "keyline-icons-main")
const taxonomy = new Bun.Transpiler({ loader: "ts" }).transformSync(
  read(join(keylineRoot, "lib/icon-taxonomy.ts")).replace(
    /import (\w+) from "@\/lib\/([^"]+\.json)"/g,
    (_, variable, file) =>
      `const ${variable} = ${read(join(keylineRoot, "lib", file))};`
  )
)
const { categoryOf, aliasesFor } = await import(
  `data:text/javascript;base64,${Buffer.from(taxonomy).toString("base64")}`
)
const keylineAssets = Object.create(null)
const keylineIcons = new Map()
for (const corner of ["", "sharp"]) {
  for (const style of ["stroke", "two-tone", "duotone", "fill"]) {
    const variant = corner ? `sharp-${style}` : style
    const dir = join(keylineRoot, "icons", corner, style)
    for (const file of files(dir, ".svg")) {
      const name = basename(file, ".svg")
      keylineAssets[`${variant}/${file}`] = read(join(dir, file)).trim()
      if (!keylineIcons.has(name)) {
        keylineIcons.set(name, {
          name,
          category: categoryOf(name),
          keywords: aliasesFor(name),
          variants: [],
        })
      }
      keylineIcons.get(name).variants.push(variant)
    }
  }
}

const kubai = "kubai-icons-master"
const { loadIcons, categories } = await load(kubai, "tools", "registry.mjs")
const { renderInner } = await load(
  kubai,
  "packages",
  "core",
  "src",
  "render.js"
)
const { duoMarkup } = await load(kubai, "packages", "core", "src", "duotone.js")
const { lineStill, LINE_VARIANTS } = await load(
  kubai,
  "packages",
  "core",
  "src",
  "line.js"
)
const { icons: layered } = await loadIcons()
const categoriesById = new Map(categories.map(({ id, en }) => [id, en]))
const kubaiAssets = Object.create(null)
const kubaiIcons = new Map()
function kubaiAsset(icon, variant, svg) {
  kubaiAssets[`${variant}/${icon.name}.svg`] = svg
  if (!kubaiIcons.has(icon.name)) {
    kubaiIcons.set(icon.name, {
      name: icon.name,
      category: categoriesById.get(icon.category) ?? "Other",
      keywords: (icon.tags ?? []).filter((tag) => !/\p{Script=Han}/u.test(tag)),
      variants: [],
    })
  }
  kubaiIcons.get(icon.name).variants.push(variant)
}
for (const icon of layered)
  kubaiAsset(
    icon,
    "layered",
    renderInner(icon, {
      k: "__K__",
      paint: "template",
      names: false,
    })
  )
const twoTone = []
const line = []
for (const directory of ["icons-duotone", "icons-line"]) {
  const dir = join(refs, kubai, directory)
  for (const file of files(dir, ".json")) {
    const icon = json(join(dir, file))
    if (directory === "icons-duotone") {
      twoTone.push({ ...icon, markup: duoMarkup(icon) })
      const markup = duoMarkup(icon, {
        colors: { a: "currentColor", b: "currentColor", light: 0.4 },
      })
        .replace(/<g data-l="[^"]*">/g, "<g>")
        .replace(/__K__/g, "d")
      kubaiAsset(
        icon,
        "two-tone",
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="24" height="24" fill="none">${markup}</svg>`
      )
    } else {
      line.push(icon)
      for (const variant of LINE_VARIANTS) {
        kubaiAsset(icon, variant, lineStill(icon, { id: "l", variant }))
      }
    }
  }
}

const { svgs } = await load("svgl-main", "src", "data", "svgs.ts")
const svgDir = join(refs, "svgl-main", "static", "library")
const logoAssets = Object.fromEntries(
  files(svgDir, ".svg").map((file) => [
    file,
    staticLogo(read(join(svgDir, file)), file),
  ])
)
const namesByCase = new Map(
  Object.keys(logoAssets).map((name) => [name.toLowerCase(), name])
)
function logoFile(route) {
  const prefix = /^\/?library\//
  if (typeof route !== "string" || !prefix.test(route))
    throw new Error(`Unexpected SVGL asset route: ${route}`)
  const file = namesByCase.get(
    decodeURIComponent(route.replace(prefix, "")).toLowerCase()
  )
  if (!file) throw new Error(`Missing SVGL asset: ${route}`)
  return file
}
function logoVariants(value) {
  if (typeof value === "string") return { light: logoFile(value) }
  return { light: logoFile(value.light), dark: logoFile(value.dark) }
}
const logoIds = new Set()
const logos = svgs
  .map(({ route, wordmark, category, ...meta }, index) => {
    const mark = logoVariants(route)
    const base = basename(mark.light, ".svg")
    const id = logoIds.has(base) ? `${base}-${index}` : base
    logoIds.add(id)
    return {
      ...meta,
      id,
      categories: [category].flat(),
      mark,
      ...(wordmark ? { wordmark: logoVariants(wordmark) } : {}),
    }
  })
  .reverse()

mkdirSync(output, { recursive: true })
const motion = await buildIconMotion(join(refs, kubai), {
  layered,
  twoTone,
  line,
  license: read(join(output, "kubai-LICENSE.txt")),
})
writePack("keyline", keylineAssets)
writePack("kubai", kubaiAssets)
writePack("motion", motion)
writePack("svgl", logoAssets)
writeFileSync(
  join(output, "icons.json"),
  JSON.stringify({
    keyline: [...keylineIcons.values()].sort((a, b) =>
      a.name.localeCompare(b.name)
    ),
    kubai: [...kubaiIcons.values()].sort((a, b) =>
      a.name.localeCompare(b.name)
    ),
  })
)
writeFileSync(join(output, "logos.json"), JSON.stringify(logos))
for (const [name, items, assets] of [
  ["Keyline", keylineIcons.size, keylineAssets],
  ["Kubai", kubaiIcons.size, kubaiAssets],
  ["SVGL", logos.length, logoAssets],
])
  console.log(
    `${name}: ${items} entries, ${Object.keys(assets).length} SVG files`
  )
