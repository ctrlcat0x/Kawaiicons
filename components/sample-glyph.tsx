import { useId } from "react"

import { iconPaths, type IconStyle, type Sample } from "@/lib/preview-icons"

export function SampleGlyph({
  icon,
  style,
  className = "size-6 sm:size-7",
}: {
  icon: Sample
  style: IconStyle
  className?: string
}) {
  const maskId = useId()
  const { bodyFill, opacity, cutout } = iconPaths(icon, style)
  const body = <path d={icon.body} fill={bodyFill} fillOpacity={opacity} />

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {cutout ? (
        <>
          <defs>
            <mask id={maskId}>
              <rect width="24" height="24" fill="white" stroke="none" />
              <path d={icon.detail} stroke="black" />
            </mask>
            <mask id={`${maskId}-outside`}>
              <rect width="24" height="24" fill="white" stroke="none" />
              <path d={icon.body} fill="black" stroke="black" />
            </mask>
          </defs>
          <g mask={`url(#${maskId})`}>{body}</g>
          <path d={icon.detail} mask={`url(#${maskId}-outside)`} />
        </>
      ) : (
        <>
          {body}
          {icon.detail && <path d={icon.detail} />}
        </>
      )}
    </svg>
  )
}
