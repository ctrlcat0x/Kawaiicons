import { readFileSync } from "node:fs"
import { join } from "node:path"
import { gunzipSync } from "node:zlib"

import { findIconArtwork } from "@/lib/unified-catalog"
import { fillTemplate } from "@/lib/catalog-paint/template"

const sources = ["keyline", "kubai", "svgl"] as const
type Source = (typeof sources)[number]
const packs = new Map<Source | "motion", Record<string, string>>()

function loadPack(source: Source | "motion") {
  const cached = packs.get(source)
  if (cached) return cached

  const data = readFileSync(
    join(process.cwd(), "data", "catalog", `${source}.json.gz`)
  )
  const pack = JSON.parse(gunzipSync(data).toString("utf8")) as Record<
    string,
    string
  >
  packs.set(source, pack)
  return pack
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ source: string; asset: string[] }> }
) {
  const { source, asset } = await params
  if (
    source === "motion" &&
    asset.length === 1 &&
    /^[\w-]+\.js$/.test(asset[0])
  ) {
    const modules = loadPack("motion")
    if (!Object.hasOwn(modules, asset[0]))
      return new Response(null, { status: 404 })
    return new Response(modules[asset[0]], {
      headers: {
        "Content-Type": "text/javascript; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, no-cache",
      },
    })
  }
  const artwork =
    source === "icons" && asset.length === 2 && asset[1].endsWith(".svg")
      ? findIconArtwork(asset[1].slice(0, -4), asset[0])
      : undefined
  const catalog =
    artwork?.source ?? sources.find((candidate) => candidate === source)
  if (!catalog) return new Response(null, { status: 404 })

  const pack = loadPack(catalog)
  const key = artwork
    ? `${artwork.variant}/${artwork.name}.svg`
    : asset.join("/")
  if (!Object.hasOwn(pack, key)) return new Response(null, { status: 404 })

  let svg = pack[key]
  const options = new URL(request.url).searchParams
  const input = options.get("color")
  const color =
    input && /^[a-f\d]{6}(?:[a-f\d]{2})?$/i.test(input) ? input : undefined
  const requestedSize = options.get("size")
  const size =
    requestedSize &&
    /^\d{2}$/.test(requestedSize) &&
    Number(requestedSize) >= 16 &&
    Number(requestedSize) <= 64
      ? Number(requestedSize)
      : undefined
  if (catalog === "kubai" && key.startsWith("layered/")) {
    const name = key.slice("layered/".length, -".svg".length)
    svg = fillTemplate(
      { name, markup: svg, tone: undefined },
      {
        accent: color ? `#${color.slice(0, 6)}` : undefined,
        variant: options.get("finish") === "soft" ? "soft" : "color",
        size: size ?? 24,
      }
    )
    if (color?.length === 8)
      svg = svg.replace(
        "<svg",
        `<svg opacity="${parseInt(color.slice(6), 16) / 255}"`
      )
  } else if (catalog !== "svgl" && color) {
    svg = svg.replace(/\bcurrentColor\b/gi, `#${color}`)
  }
  if (catalog !== "svgl" && size) {
    svg = svg.replace(/<svg\b[^>]*>/i, (tag) => {
      const scalable = tag.replace(
        /\s+(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*')/gi,
        ""
      )
      return scalable.replace("<svg", `<svg width="${size}" height="${size}"`)
    })
  }
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
