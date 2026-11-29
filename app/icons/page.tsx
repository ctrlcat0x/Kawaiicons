import type { Metadata } from "next"
import { CatalogIntro } from "@/components/catalog-ui"
import { IconCatalog } from "@/components/icon-catalog"
import { PageReveals } from "@/components/page-reveals"
import { SiteHeader } from "@/components/site-header"
import { catalog } from "@/lib/unified-catalog"

export const metadata: Metadata = {
  title: "Interface Icons | Kawaiicons",
  description: "Browse the Kawaiicons library by category, name, and style.",
}

export default function IconsPage() {
  return (
    <PageReveals className="flex h-dvh min-h-0 flex-col overflow-hidden">
      <SiteHeader current="/icons" />
      <main className="site-header-width flex min-h-0 flex-1 flex-col pb-2 sm:pb-4">
        <CatalogIntro type="icons" />
        <IconCatalog catalog={catalog} />
      </main>
    </PageReveals>
  )
}
