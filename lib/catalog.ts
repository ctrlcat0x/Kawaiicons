export type IconSource = "kubai" | "keyline"
export type IconArtwork = { source: IconSource; name: string; variant: string }
export type LayeredFinish = "color" | "soft"
export type CatalogIcon = {
  id: string
  name: string
  category: string
  keywords: string[]
  variants: string[]
  nativeMotion: string[]
  alternate?: boolean
}

type LogoVariant = { light: string; dark?: string }

export type CatalogLogo = {
  id: string
  title: string
  subTitle?: string
  categories: string[]
  url: string
  brandUrl?: string
  mark: LogoVariant
  wordmark?: LogoVariant
}

export type LogoLook = { wordmark: boolean; dark: boolean }

export function logoArtwork(logo: CatalogLogo, look: LogoLook) {
  const artwork = look.wordmark && logo.wordmark ? logo.wordmark : logo.mark
  const file = (look.dark && artwork.dark) || artwork.light
  return { artwork, file, href: assetUrl("svgl", file) }
}

export function logoWebsite(url?: string) {
  return url && /^https?:\/\//i.test(url) ? url : undefined
}

export function assetUrl(
  source: "icons" | "svgl",
  file: string,
  color?: string,
  size?: number,
  finish?: LayeredFinish
) {
  const path = file.split("/").map(encodeURIComponent).join("/")
  const options = new URLSearchParams()
  if (color) options.set("color", color.slice(1))
  if (size) options.set("size", String(size))
  if (finish === "soft") options.set("finish", finish)
  const query = options.toString()
  return `/catalog-assets/${source}/${path}${query ? `?${query}` : ""}`
}
