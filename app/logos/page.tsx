import type { Metadata } from "next"
import { CatalogIntro } from "@/components/catalog-ui"
import { LogoCatalog } from "@/components/logo-catalog"
import { PageReveals } from "@/components/page-reveals"
import { SiteHeader } from "@/components/site-header"
import logos from "@/data/catalog/logos.json"

export const metadata: Metadata = {
  title: "Brand Logos | Kawaiicons",
  description:
    "Find SVG company and product marks, theme variants, and wordmarks.",
}

export default function LogosPage() {
  return (
    <PageReveals className="flex h-dvh min-h-0 flex-col overflow-hidden">
      <SiteHeader current="/logos" />
      <main className="site-header-width flex min-h-0 flex-1 flex-col pb-2 sm:pb-4">
        <CatalogIntro type="logos" />
        <LogoCatalog logos={logos} />
      </main>
    </PageReveals>
  )
}
