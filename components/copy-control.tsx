"use client"

import { useState } from "react"
import { Check, Copy, X } from "lucide-react"

import { Button } from "@/components/ui/button"

export function CopyControl({
  value,
  label,
  iconOnly = false,
}: {
  value: string
  label: string
  iconOnly?: boolean
}) {
  const [result, setResult] = useState<"success" | "error">()
  const Icon = result === "success" ? Check : result === "error" ? X : Copy
  const status =
    result === "success"
      ? "Copied"
      : result === "error"
        ? "Clipboard unavailable"
        : ""

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setResult("success")
    } catch {
      setResult("error")
    }
  }

  return (
    <>
      <Button
        variant={iconOnly ? "ghost" : "link"}
        size={iconOnly ? "icon-lg" : "sm"}
        type="button"
        aria-label={label}
        title={status || label}
        onClick={copy}
        className={iconOnly ? "rounded-[10px]" : "h-auto p-0 underline"}
      >
        {iconOnly ? <Icon aria-hidden="true" /> : status || label}
      </Button>
      <span className="sr-only" role="status">
        {status}
      </span>
    </>
  )
}
