import indexes from "@/data/catalog/icons.json"
import type { CatalogIcon, IconArtwork, IconSource } from "@/lib/catalog"

const categoryAliases: Record<string, string> = {
  Actions: "Interface",
  Controls: "Interface",
  Pointers: "Interface",
  "Chevrons & Carets": "Arrows",
  Commerce: "Commerce & Finance",
  Finance: "Commerce & Finance",
  Files: "Files & Documents",
  Stationery: "Files & Documents",
  Git: "Development",
  Home: "Home & Life",
  Mail: "Communication",
  Maps: "Travel & Maps",
  Sport: "Sports & Games",
  Text: "Text & Editing",
  Users: "People",
}

const merged = new Map<
  string,
  {
    category: string
    keywords: Set<string>
    variants: Record<string, IconArtwork>
    alternates: Record<string, IconArtwork>
  }
>()

for (const source of [
  "kubai",
  "keyline",
] as const satisfies readonly IconSource[]) {
  for (const icon of indexes[source]) {
    const item = merged.get(icon.name) ?? {
      category: categoryAliases[icon.category] ?? icon.category,
      keywords: new Set<string>(),
      variants: {},
      alternates: {},
    }
    for (const keyword of [...icon.keywords, icon.category])
      item.keywords.add(keyword)
    for (const variant of icon.variants) {
      const style = variant === "stroke" ? "outline" : variant
      const artwork = { source, variant, name: icon.name }
      if (Object.hasOwn(item.variants, style)) item.alternates[style] = artwork
      else item.variants[style] = artwork
    }
    merged.set(icon.name, item)
  }
}

const alternateSuffix = "~alternate"

export const catalog: CatalogIcon[] = Array.from(merged)
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([name, item]) => {
    const base = {
      id: name,
      name,
      category: item.category,
      keywords: [...item.keywords],
      variants: Object.keys(item.variants),
      nativeMotion: Object.keys(item.variants).filter(
        (style) => item.variants[style].source === "kubai"
      ),
    }
    const alternates = Object.keys(item.alternates)
    return alternates.length
      ? [
          base,
          {
            ...base,
            id: `${name}${alternateSuffix}`,
            keywords: [...base.keywords, "alternate drawing"],
            variants: alternates,
            nativeMotion: [],
            alternate: true,
          },
        ]
      : [base]
  })

export function findIconArtwork(id: string, style: string) {
  const alternate = id.endsWith(alternateSuffix)
  const item = merged.get(alternate ? id.slice(0, -alternateSuffix.length) : id)
  const variants = alternate ? item?.alternates : item?.variants
  return variants && Object.hasOwn(variants, style)
    ? variants[style]
    : undefined
}
