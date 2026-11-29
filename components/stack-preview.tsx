"use client"

import Image from "next/image"
import { useState } from "react"
import { Atom } from "lucide-react"

import { CopyControl } from "@/components/copy-control"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { samples, svgMarkup } from "@/lib/preview-icons"

const frameworks = [
  {
    name: "React",
    package: "@kawaiicons/react",
    note: "Install the Kawaiicons React components",
    example:
      'import { Bell, Folder, Search } from "@kawaiicons/react"\n\n<Bell size={20} />\n<Folder className="size-5" />\n<Search strokeWidth={1.5} />',
  },
  {
    name: "React Native",
    package: "@kawaiicons/react-native react-native-svg",
    note: "Install Kawaiicons for React Native and its SVG dependency",
    example:
      'import { Bell, Folder, Search } from "@kawaiicons/react-native"\n\n<Bell color="#4e46d6" />\n<Folder size={20} />\n<Search strokeWidth={1.5} />',
  },
  {
    name: "Vue",
    logo: "/frameworks/vue.svg",
    package: "@kawaiicons/vue",
    note: "Install the Kawaiicons Vue components",
    example:
      '<script setup>\nimport { Bell } from "@kawaiicons/vue"\n</script>\n\n<template>\n  <Bell :size="20" />\n</template>',
  },
  {
    name: "Svelte",
    logo: "/frameworks/svelte.svg",
    package: "@kawaiicons/svelte",
    note: "Install the Kawaiicons Svelte components",
    example:
      '<script>\n  import { Bell } from "@kawaiicons/svelte"\n</script>\n\n<Bell size={20} />',
  },
] as const

const managers = {
  npm: { install: "npm install", exec: "npx" },
  pnpm: { install: "pnpm add", exec: "pnpm dlx" },
  yarn: { install: "yarn add", exec: "yarn dlx" },
  bun: { install: "bun add", exec: "bunx" },
}

type Manager = keyof typeof managers
const solidTab =
  "rounded-[9px] border border-transparent px-2.5 leading-none hover:bg-background/60 data-active:border-border! data-active:shadow-xs"
const monoPanel =
  "overflow-x-auto px-4 py-3.5 font-mono text-xs leading-5 focus-visible:outline-2 focus-visible:outline-offset-[-3px] sm:text-[13px] sm:leading-[1.65]"
const plainSvg = svgMarkup(samples[1], "Line")

export function StackPreview() {
  const [framework, setFramework] = useState<string>(frameworks[0].name)
  const [manager, setManager] = useState<Manager>("npm")
  const active =
    frameworks.find(({ name }) => name === framework) ?? frameworks[0]
  const { install, exec } = managers[manager]
  const installCommand = `${install} ${active.package}`
  const cliCommand = `${exec} @kawaiicons/cli add bell`

  return (
    <div className="mx-auto mt-8 max-w-[810px] min-w-0 rounded-2xl bg-muted p-2 sm:mt-10">
      <Tabs
        value={framework}
        onValueChange={setFramework}
        className="min-w-0 gap-0"
      >
        <div
          data-reveal={0}
          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-t-xl bg-background px-3 pt-3 pb-2.5"
        >
          <TabsList
            aria-label="Framework"
            className="h-9! max-w-full rounded-[11px]"
          >
            {frameworks.map((item) => (
              <TabsTrigger
                key={item.name}
                value={item.name}
                className={`${solidTab} px-2 text-[11px] min-[395px]:text-xs sm:px-3 sm:text-sm`}
              >
                {"logo" in item ? (
                  <Image
                    src={item.logo}
                    alt=""
                    width={15}
                    height={15}
                    className="hidden min-[430px]:block"
                  />
                ) : (
                  <Atom
                    aria-hidden="true"
                    className="hidden text-sky-500 min-[430px]:block"
                  />
                )}
                {item.name}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="flex items-center gap-1.5">
            <ToggleGroup
              aria-label="Package manager"
              value={[manager]}
              onValueChange={(value) => {
                const next = value[0] as Manager | undefined
                if (next) setManager(next)
              }}
              spacing={1}
              className="rounded-[11px] bg-muted p-[3px]"
            >
              {(Object.keys(managers) as Manager[]).map((name) => (
                <ToggleGroupItem
                  key={name}
                  value={name}
                  className="h-7 rounded-[9px] border border-transparent px-2.5 text-xs hover:bg-background/60 aria-pressed:border-border aria-pressed:bg-background aria-pressed:shadow-xs sm:text-sm"
                >
                  {name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <CopyControl
              key={installCommand}
              label="Copy install command"
              value={installCommand}
              iconOnly
            />
          </div>
        </div>
        <div data-reveal={1}>
          {frameworks.map((item) => (
            <TabsContent key={item.name} value={item.name} className="min-w-0">
              <div className="rounded-b-xl bg-background px-3 pb-3">
                <pre
                  tabIndex={0}
                  aria-label="Installation commands"
                  className={`${monoPanel} rounded-lg bg-muted`}
                >
                  <code>
                    <span className="text-muted-foreground"># {item.note}</span>
                    {"\n"}
                    <span className="text-muted-foreground">$ </span>
                    {installCommand}
                    {"\n\n"}
                    <span className="text-muted-foreground">
                      # Or save one icon as SVG
                    </span>
                    {"\n"}
                    <span className="text-muted-foreground">$ </span>
                    {cliCommand}
                  </code>
                </pre>
              </div>
              <pre
                tabIndex={0}
                aria-label={`${item.name} usage example`}
                className={`${monoPanel} mt-2 min-h-34 rounded-xl bg-background py-4`}
              >
                <code>{item.example}</code>
              </pre>
            </TabsContent>
          ))}
        </div>
      </Tabs>
      <p
        data-reveal={2}
        className="px-1 pt-3 pb-1 text-sm leading-relaxed text-muted-foreground"
      >
        The commands above preview the planned package names. To try an icon
        now, <CopyControl value={plainSvg} label="copy the sample SVG" /> and
        paste it into your project.
      </p>
    </div>
  )
}
