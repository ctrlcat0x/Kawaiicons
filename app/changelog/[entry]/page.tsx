import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { PageReveals } from "@/components/page-reveals"
import { SiteHeader } from "@/components/site-header"
import { entries, EntryBody, EntryHeading } from "../entries"

type EntryPageProps = {
  params: Promise<{ entry: string }>
}

export function generateStaticParams() {
  return entries.map(({ id }) => ({ entry: id }))
}

async function getEntry(params: EntryPageProps["params"]) {
  const { entry } = await params
  const match = entries.find(({ id }) => id === entry)
  if (!match) notFound()
  return match
}

export async function generateMetadata({
  params,
}: EntryPageProps): Promise<Metadata> {
  const entry = await getEntry(params)
  return { title: `${entry.title} | Kawaiicons`, description: entry.summary }
}

export default async function EntryPage({ params }: EntryPageProps) {
  const entry = await getEntry(params)

  return (
    <PageReveals key={entry.id}>
      <SiteHeader current="/changelog" />
      <main className="mx-auto w-full max-w-[768px] px-5 pt-7 pb-24 sm:px-8">
        <Link
          data-reveal={0}
          href={`/changelog#${entry.id}`}
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ArrowLeft size={14} aria-hidden="true" /> Changelog
        </Link>
        <article>
          <EntryHeading
            entry={entry}
            latest={entry.id === entries[0].id}
            heading="h1"
          />
          <EntryBody entry={entry} />
        </article>
      </main>
    </PageReveals>
  )
}
