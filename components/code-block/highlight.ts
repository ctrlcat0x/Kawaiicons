import { createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import bash from "shiki/langs/bash.mjs"
import html from "shiki/langs/html.mjs"
import javascript from "shiki/langs/javascript.mjs"
import tsx from "shiki/langs/tsx.mjs"
import xml from "shiki/langs/xml.mjs"
import dark from "shiki/themes/one-dark-pro.mjs"
import light from "shiki/themes/one-light.mjs"

export type CodeLanguage = "bash" | "html" | "javascript" | "tsx" | "xml"

let highlighter: ReturnType<typeof createHighlighterCore> | undefined

export async function highlightCode(code: string, lang: CodeLanguage) {
  highlighter ??= createHighlighterCore({
    themes: [light, dark],
    langs: [bash, html, javascript, tsx, xml],
    engine: createJavaScriptRegexEngine(),
  })

  return (await highlighter).codeToHtml(code, {
    lang,
    themes: { light: light.name, dark: dark.name },
    defaultColor: false,
  })
}
