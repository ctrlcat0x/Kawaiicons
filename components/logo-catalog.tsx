"use client"

import {
  ALargeSmall,
  Bookmark,
  Download,
  ExternalLink,
  Moon,
  Sun,
} from "lucide-react"
import { AnimatePresence } from "motion/react"
import {
  useDeferredValue,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react"

import {
  AssetImage,
  CatalogResults,
  CatalogSearch,
  CatalogSidebar,
  countCategories,
} from "@/components/catalog-ui"
import { LogoCopyMenu } from "@/components/logo-copy-menu"
import { CatalogDialog } from "@/components/catalog-dialog"
import { LogoDetails } from "@/components/logo-details"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  logoArtwork,
  logoWebsite,
  type CatalogLogo,
  type LogoLook,
} from "@/lib/catalog"
import { cn } from "@/lib/utils"

const storageKey = "kawaiicons:saved-logos"
const changeEvent = "kawaiicons:logo-bookmarks-changed"
const pageSize = 50

function bookmarkSnapshot() {
  try {
    return localStorage.getItem(storageKey) ?? "[]"
  } catch {
    return "[]"
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(changeEvent, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(changeEvent, callback)
  }
}

function readBookmarks(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value)
      ? value.filter((key): key is string => typeof key === "string")
      : []
  } catch {
    return []
  }
}

function LogoCard({
  logo,
  onOpen,
}: {
  logo: CatalogLogo
  onOpen: (look: LogoLook) => void
}) {
  const [look, setLook] = useState<LogoLook>({ dark: false, wordmark: false })
  const { artwork, file, href } = logoArtwork(logo, look)
  const site = logoWebsite(logo.url)

  return (
    <article className="group relative flex min-h-39 flex-1 flex-col items-center rounded-2xl bg-muted/65 px-2 pt-3 pb-2 text-center transition-colors hover:bg-muted sm:px-3">
      {artwork.dark && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="absolute top-2 right-2 z-1"
          title="Toggle light or dark artwork"
          aria-label={`Dark artwork for ${logo.title}`}
          aria-pressed={look.dark}
          onClick={() => setLook({ ...look, dark: !look.dark })}
        >
          {look.dark ? <Sun /> : <Moon />}
        </Button>
      )}
      <button
        type="button"
        aria-label={`View ${logo.title} details`}
        aria-haspopup="dialog"
        onClick={() => onOpen(look)}
        className="flex min-h-25 w-full flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg px-2 pt-2 pb-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          className={cn(
            "grid h-14 w-full max-w-34 place-items-center rounded-lg",
            look.dark && artwork.dark && "bg-neutral-900"
          )}
        >
          <AssetImage
            key={file}
            src={href}
            size={look.wordmark ? 108 : 42}
            className="max-h-11 max-w-[90%] motion-safe:transition-transform motion-safe:group-hover:scale-105"
          />
        </span>
        <span
          className="w-full truncate text-sm font-semibold"
          title={
            logo.subTitle ? `${logo.title} · ${logo.subTitle}` : logo.title
          }
        >
          {logo.title}
        </span>
      </button>
      <div className="flex flex-wrap justify-center gap-0.5">
        <LogoCopyMenu name={logo.title} file={file} href={href} />
        <a
          href={href}
          download={file}
          aria-label={`Download SVG for ${logo.title}`}
          title="Download SVG"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <Download />
        </a>
        {site && (
          <a
            href={site}
            target="_blank"
            rel="noreferrer"
            aria-label={`Visit ${logo.title} website`}
            title="Visit website"
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <ExternalLink />
          </a>
        )}
        {logo.wordmark && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            title="Toggle wordmark"
            aria-label={`Wordmark for ${logo.title}`}
            aria-pressed={look.wordmark}
            onClick={() => setLook({ wordmark: !look.wordmark, dark: false })}
          >
            <ALargeSmall />
          </Button>
        )}
      </div>
    </article>
  )
}

export function LogoCatalog({ logos }: { logos: CatalogLogo[] }) {
  const [category, setCategory] = useState("All logos")
  const [query, setQuery] = useState("")
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false)
  const [selection, setSelection] = useState<{
    logo: CatalogLogo
    look: LogoLook
    order: CatalogLogo[]
  } | null>(null)
  const raw = useSyncExternalStore(subscribe, bookmarkSnapshot, () => "[]")
  const bookmarks = useMemo(() => new Set(readBookmarks(raw)), [raw])
  const search = useDeferredValue(query).trim().toLowerCase()
  const categories = useMemo(
    () => countCategories(logos, (logo) => logo.categories),
    [logos]
  )
  const results = useMemo(
    () =>
      logos.filter(
        (logo) =>
          (!bookmarkedOnly || bookmarks.has(logo.id)) &&
          (category === "All logos" || logo.categories.includes(category)) &&
          `${logo.title} ${logo.subTitle ?? ""} ${logo.categories.join(" ")} ${logo.url}`
            .toLowerCase()
            .includes(search)
      ),
    [logos, bookmarkedOnly, bookmarks, category, search]
  )
  const order =
    selection?.order.filter(
      (logo) =>
        !bookmarkedOnly ||
        bookmarks.has(logo.id) ||
        logo.id === selection.logo.id
    ) ?? []
  const activeIndex = selection ? order.indexOf(selection.logo) : -1
  const previous = activeIndex > 0 ? order[activeIndex - 1] : undefined
  const next = activeIndex >= 0 ? order[activeIndex + 1] : undefined

  function navigate(logo: CatalogLogo) {
    if (selection)
      setSelection({
        ...selection,
        logo,
        look: { wordmark: false, dark: false },
      })
  }

  function toggleBookmark(id: string) {
    const next = new Set(readBookmarks(bookmarkSnapshot()))
    if (next.has(id)) next.delete(id)
    else next.add(id)
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next]))
    } catch {
      return
    }
    window.dispatchEvent(new Event(changeEvent))
  }

  return (
    <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-2 lg:grid-cols-[200px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-7">
      <CatalogSidebar
        choices={[["All logos", logos.length], ...categories]}
        value={category}
        onChange={setCategory}
      />
      <section
        aria-label="Logo results"
        className="flex min-h-0 min-w-0 flex-col"
      >
        <div
          data-reveal={1}
          className="mb-2 flex min-w-0 shrink-0 flex-wrap items-center gap-2.5"
        >
          <div className="min-w-0 flex-[1_1_128px] sm:flex-[1_1_220px]">
            <CatalogSearch
              query={query}
              onChange={setQuery}
              placeholder="Search logos by name or category"
            />
          </div>
          <Button
            type="button"
            variant={bookmarkedOnly ? "secondary" : "outline"}
            aria-pressed={bookmarkedOnly}
            size="lg"
            onClick={() => {
              setBookmarkedOnly(!bookmarkedOnly)
              setCategory("All logos")
            }}
          >
            <Bookmark
              data-icon="inline-start"
              fill={bookmarkedOnly ? "currentColor" : "none"}
            />
            Bookmarked{bookmarks.size > 0 && ` (${bookmarks.size})`}
          </Button>
        </div>
        <CatalogResults
          key={JSON.stringify([category, search, bookmarkedOnly])}
          label="Scrollable logo grid"
          items={results}
          batchSize={pageSize}
          itemKey={(logo) => logo.id}
          gridClassName="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 xl:grid-cols-5"
          empty={
            bookmarkedOnly && !bookmarks.size
              ? "Open a logo and bookmark it to find it here."
              : "No logos match. Try another search or category."
          }
          renderItem={(logo) => (
            <LogoCard
              logo={logo}
              onOpen={(look) => setSelection({ logo, look, order: results })}
            />
          )}
        />
      </section>
      <AnimatePresence>
        {selection && (
          <CatalogDialog
            kind="logo"
            itemKey={selection.logo.id}
            name={selection.logo.title}
            previous={previous ? () => navigate(previous) : undefined}
            next={next ? () => navigate(next) : undefined}
            onDismiss={() => setSelection(null)}
          >
            <LogoDetails
              logo={selection.logo}
              initialLook={selection.look}
              bookmarked={bookmarks.has(selection.logo.id)}
              onBookmark={() => toggleBookmark(selection.logo.id)}
            />
          </CatalogDialog>
        )}
      </AnimatePresence>
    </div>
  )
}
