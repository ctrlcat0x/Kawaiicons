import type { Metadata } from "next"
import localFont from "next/font/local"

import "./globals.css"

const allo = localFont({
  src: "./fonts/AlloVariable-Friendly-Display.woff2",
  variable: "--type-sans",
  weight: "100 900",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
})

export const metadata: Metadata = {
  title: "Kawaiicons — Every icon knows its move",
  description:
    "Explore interface icon styles, interactive motion, and copyable SVG samples.",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${allo.variable} font-sans antialiased`}>
      <body>{children}</body>
    </html>
  )
}
