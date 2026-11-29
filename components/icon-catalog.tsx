"use client"

import { AnimatePresence } from "motion/react"
import { useDeferredValue, useMemo, useState } from "react"

import {
  CatalogResults,
  CatalogSearch,
  CatalogSidebar,
  countCategories,
} from "@/components/catalog-ui"
import { CatalogIconPreview } from "@/components/catalog-icon-preview"
import { CatalogDialog } from "@/components/catalog-dialog"
import { ColorPicker } from "@/components/catalog-controls/color-picker"
import { SliderDetents } from "@/components/catalog-controls/slider-detents"
import { IconDetails, iconSizes, iconTitle } from "@/components/icon-details"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { type CatalogIcon, type LayeredFinish } from "@/lib/catalog"

const styles = [
  ["layered", "Layered"],
  ["two-tone", "Two-tone"],
  ["outline", "Line"],
  ["line-duo", "Line two-tone"],
  ["duotone", "Duotone"],
  ["fill", "Solid"],
  ["solid-tint", "Solid tint"],
]
const sharpStyles: Record<string, string | undefined> = {
  outline: "sharp-stroke",
  "two-tone": "sharp-two-tone",
  duotone: "sharp-duotone",
  fill: "sharp-fill",
}
const segmentClass =
  "h-6 rounded-md! border border-transparent px-1.5! text-xs font-medium sm:px-2! aria-pressed:border-border aria-pressed:bg-background aria-pressed:shadow-xs"
const formatIconSize = (size: number) => `${size} px`
const palette = [
  ["Blue", "#4084f5"],
  ["Pink", "#d83583"],
  ["Green", "#168f55"],
  ["Black", "#22242b"],
]
const mixedPalette = ["#4084f5", "#7950d8", "#d83583", "#e36e27", "#168f55"]
const mixedSwatch = `conic-gradient(${mixedPalette.map((color, i) => `${color} ${i * 20}% ${(i + 1) * 20}%`).join(", ")})`

function mixedColor(name: string) {
  let hash = 2166136261
  for (let i = 0; i < name.length; i++)
    hash = Math.imul(hash ^ name.charCodeAt(i), 16777619)
  return mixedPalette[(hash >>> 0) % mixedPalette.length]
}

const categoryOrder = [
  "Files & Documents",
  "Text & Editing",
  "Interface",
  "Layout",
  "Arrows",
  "Communication",
  "People",
  "Security",
  "Devices",
  "Media",
  "Charts",
  "Commerce & Finance",
  "Time",
  "Weather",
  "Nature",
  "Home & Life",
  "Food & Drink",
  "Travel & Maps",
  "Transport",
  "Tools",
  "Development",
  "Science",
  "Education",
  "Health",
  "Sports & Games",
  "Shapes",
]
const categoryRank = (category: string) => {
  const index = categoryOrder.indexOf(category)
  return index === -1 ? categoryOrder.length : index
}
const pageSize = 70

export function IconCatalog({ catalog }: { catalog: CatalogIcon[] }) {
  const [styleChoice, setStyleChoice] = useState("two-tone")
  const [sharp, setSharp] = useState(false)
  const style = (sharp && sharpStyles[styleChoice]) || styleChoice
  const [layeredFinish, setLayeredFinish] = useState<LayeredFinish>("color")
  const [category, setCategory] = useState("All icons")
  const [query, setQuery] = useState("")
  const [color, setColor] = useState(palette[0][1])
  const [mixed, setMixed] = useState(false)
  const [size, setSize] = useState(36)
  const [selection, setSelection] = useState<CatalogIcon | null>(null)
  const search = useDeferredValue(query)
  const deferredColor = useDeferredValue(color)
  const finish = style === "layered" ? layeredFinish : undefined
  const icons = useMemo(
    () => catalog.filter((icon) => icon.variants.includes(style)),
    [catalog, style]
  )
  const categories = useMemo(
    () =>
      countCategories(icons, (icon) => [icon.category]).sort(
        ([a], [b]) => categoryRank(a) - categoryRank(b)
      ),
    [icons]
  )
  const results = useMemo(() => {
    const words = search
      .toLowerCase()
      .trim()
      .split(/[\s-]+/)
      .filter(Boolean)
    return icons.filter((icon) => {
      if (category !== "All icons" && icon.category !== category) return false
      const text =
        `${icon.name} ${icon.category} ${icon.keywords.join(" ")}`.toLowerCase()
      return words.every((word) => text.includes(word))
    })
  }, [search, icons, category])
  const activeIndex = selection ? results.indexOf(selection) : -1
  const previous = activeIndex > 0 ? results[activeIndex - 1] : undefined
  const next = activeIndex >= 0 ? results[activeIndex + 1] : undefined

  function chooseStyle(choice: string | undefined, sharpCorner: boolean) {
    if (!choice) return
    const sharpStyle = sharpCorner ? sharpStyles[choice] : undefined
    const next = sharpStyle ?? choice
    if (next === style) return
    setStyleChoice(choice)
    setSharp(Boolean(sharpStyle))
    if (
      category !== "All icons" &&
      !catalog.some(
        (icon) => icon.category === category && icon.variants.includes(next)
      )
    ) {
      setCategory("All icons")
    }
  }

  function chooseColor(value: string) {
    setColor(value)
    setMixed(false)
  }

  return (
    <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-2 lg:grid-cols-[200px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-7">
      <CatalogSidebar
        choices={[["All icons", icons.length], ...categories]}
        value={category}
        onChange={setCategory}
      />
      <section
        aria-label="Icon results"
        className="flex min-h-0 min-w-0 flex-col"
      >
        <div
          data-reveal={1}
          className="grid min-w-0 shrink-0 gap-2.5 pb-3 sm:gap-3 sm:pb-4"
        >
          <CatalogSearch
            query={query}
            onChange={setQuery}
            placeholder="Search by name or meaning"
          />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm sm:gap-x-4 sm:gap-y-2">
            <div
              className="flex flex-wrap items-center gap-1 sm:gap-1.5"
              role="group"
              aria-label="Icon color"
            >
              <button
                type="button"
                aria-label="Mixed colors"
                aria-pressed={mixed}
                title="Mixed colors"
                onClick={() => setMixed(true)}
                className="size-4.5 cursor-pointer rounded-full border border-black/10 outline-offset-1 hover:brightness-110 aria-pressed:outline-2 aria-pressed:outline-ring sm:size-[22px] sm:outline-offset-2"
                style={{ background: mixedSwatch }}
              />
              {palette.map(([name, value]) => (
                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  aria-pressed={!mixed && color.toLowerCase() === value}
                  title={name}
                  onClick={() => chooseColor(value)}
                  className="size-4.5 cursor-pointer rounded-full border border-black/10 outline-offset-1 hover:brightness-110 aria-pressed:outline-2 aria-pressed:outline-ring sm:size-[22px] sm:outline-offset-2"
                  style={{ backgroundColor: value }}
                />
              ))}
              <ColorPicker
                value={color}
                onValueChange={chooseColor}
                label="Custom icon color"
                compact
              />
            </div>
            <div className="contents sm:flex sm:max-w-full sm:min-w-0 sm:flex-wrap sm:items-center sm:gap-2">
              <ToggleGroup
                aria-label="Icon style"
                value={[styleChoice]}
                onValueChange={([value]) => chooseStyle(value, sharp)}
                spacing={0}
                className="max-w-full flex-wrap rounded-lg bg-muted/70 p-0.5"
              >
                {styles.map(([value, label]) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className={segmentClass}
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <ToggleGroup
                aria-label="Icon corners"
                value={[sharp ? "sharp" : "rounded"]}
                onValueChange={([value]) => {
                  if (value) chooseStyle(styleChoice, value === "sharp")
                }}
                spacing={0}
                className="rounded-lg bg-muted/70 p-0.5"
              >
                <ToggleGroupItem value="rounded" className={segmentClass}>
                  Rounded
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="sharp"
                  className={segmentClass}
                  disabled={!sharpStyles[styleChoice]}
                  title={
                    !sharpStyles[styleChoice]
                      ? "Sharp corners are unavailable for this style"
                      : undefined
                  }
                >
                  Sharp
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
            {finish && (
              <ToggleGroup
                aria-label="Layered finish"
                value={[finish]}
                onValueChange={([value]) => {
                  if (value === "color" || value === "soft")
                    setLayeredFinish(value)
                }}
                spacing={0}
                className="rounded-lg border bg-muted/70 p-0.5"
              >
                {(["color", "soft"] as const).map((value) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className={segmentClass}
                  >
                    {value === "color" ? "Color" : "Soft"}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-29 sm:w-40">
                <SliderDetents
                  value={size}
                  onValueChange={setSize}
                  min={16}
                  max={64}
                  step={2}
                  detents={iconSizes}
                  label="Icon size"
                  format={formatIconSize}
                />
              </div>
            </div>
          </div>
        </div>
        <CatalogResults
          key={JSON.stringify([style, category, search])}
          label="Scrollable icon grid"
          items={results}
          batchSize={pageSize}
          itemKey={(icon) => icon.id}
          gridClassName="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3 xl:grid-cols-7"
          empty="No icons match. Try another search or category."
          renderItem={(icon) => (
            <button
              type="button"
              onClick={() => setSelection(icon)}
              aria-label={
                icon.alternate ? `${icon.name} (alternate drawing)` : icon.name
              }
              className="group relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center rounded-2xl bg-muted/65 text-muted-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <CatalogIconPreview
                icon={icon}
                style={style}
                color={mixed ? mixedColor(icon.name) : deferredColor}
                finish={finish}
                size={size}
                trigger="parent"
              />
              <span className="absolute inset-x-1 bottom-2 truncate text-center text-[11px] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                {icon.alternate ? `${icon.name} · alternate` : icon.name}
              </span>
            </button>
          )}
        />
      </section>
      <AnimatePresence>
        {selection && (
          <CatalogDialog
            kind="icon"
            itemKey={selection.id}
            name={iconTitle(selection)}
            previous={previous ? () => setSelection(previous) : undefined}
            next={next ? () => setSelection(next) : undefined}
            onDismiss={() => setSelection(null)}
          >
            <IconDetails
              icon={selection}
              style={style}
              color={mixed ? mixedColor(selection.name) : color}
              finish={finish}
              initialSize={size}
            />
          </CatalogDialog>
        )}
      </AnimatePresence>
    </div>
  )
}
