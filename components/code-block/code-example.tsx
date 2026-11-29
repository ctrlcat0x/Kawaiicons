"use client"

import { useEffect, useState } from "react"

import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockGroup,
  CodeBlockHeader,
  CodeBlockIcon,
} from "@/components/code-block/code-block"
import type { CodeLanguage } from "@/components/code-block/highlight"
import { CopyControl } from "@/components/copy-control"
import { cn } from "@/lib/utils"

import styles from "./code-example.module.css"

const fileExtensions: Record<CodeLanguage, string> = {
  bash: "sh",
  html: "html",
  javascript: "js",
  tsx: "tsx",
  xml: "svg",
}

export function CodeExample({
  title,
  code,
  language = "tsx",
  copyLabel = `Copy ${title}`,
  copy = true,
  className,
}: {
  title: string
  code: string
  language?: CodeLanguage
  copyLabel?: string
  copy?: boolean
  className?: string
}) {
  const [result, setResult] = useState<{
    code: string
    language: CodeLanguage
    html: string
  }>()
  const html =
    result?.code === code && result.language === language
      ? result.html
      : undefined

  useEffect(() => {
    let cancelled = false
    import("./highlight")
      .then(({ highlightCode }) => highlightCode(code, language))
      .then((html) => {
        if (!cancelled) setResult({ code, language, html })
      })
      .catch(() => {
        // Keep the plain code readable if the highlighter cannot load.
      })
    return () => {
      cancelled = true
    }
  }, [code, language])

  return (
    <CodeBlock className="min-w-0">
      <CodeBlockHeader className="h-9 shrink-0 border-b border-border/70 px-3 py-0">
        <CodeBlockGroup className="min-w-0 text-xs">
          <span aria-hidden="true" className="shrink-0">
            <CodeBlockIcon language={fileExtensions[language]} />
          </span>
          <span className="truncate">{title}</span>
        </CodeBlockGroup>
        {copy && (
          <CopyControl key={code} value={code} label={copyLabel} iconOnly />
        )}
      </CodeBlockHeader>
      <CodeBlockContent
        tabIndex={0}
        role="region"
        data-code-scroll
        aria-label={`${title} code`}
        data-line-numbers={code.includes("\n") || undefined}
        className={cn(
          styles.content,
          "overflow-auto rounded-none focus-visible:outline-2 focus-visible:outline-offset-[-3px]",
          className
        )}
      >
        {html ? (
          <div dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <pre>
            <code>{code}</code>
          </pre>
        )}
      </CodeBlockContent>
    </CodeBlock>
  )
}
