import { mkdtempSync, rmSync, rmdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { basename, dirname, join, resolve } from "node:path"

const modulePath = (path) => JSON.stringify(path.replaceAll("\\", "/"))

export async function buildIconMotion(
  root,
  { layered, twoTone, line, license }
) {
  const dir = mkdtempSync(join(tmpdir(), "kawaiicons-motion-"))
  const buildDir = resolve(dir, "build")
  const entries = []
  const groups = new Map()
  function entry(name, source) {
    const path = join(dir, `${name}.js`)
    entries.push(path)
    writeFileSync(path, source)
  }
  function add(name, key, code, imports = []) {
    const prefix = name[0].toLowerCase()
    const group = groups.get(prefix) ?? { icons: [], imports: new Map() }
    group.icons.push(`${JSON.stringify(`${key}/${name}`)}:()=>${code}`)
    for (const [file, alias] of imports) group.imports.set(file, alias)
    groups.set(prefix, group)
  }
  const core = (name) => modulePath(join(root, "packages", "core", "src", name))

  try {
    entry(
      "runtime",
      `
      import { renderInner } from ${core("render.js")};
      import { toSvg, uid } from ${core("icon.js")};
      import { animate } from ${core("runtime.js")};

      // Some solid drawings bake the moving detail into the silhouette. Keep the
      // authored motion whenever its target survives, and move the solid shape
      // as a unit when the cut-out no longer exists as a layer.
      const solidPoses = {
        disc: { r: [10, 26], s: [.95, 1.06, 1] },
        heatmap: { sx: [.95, 1.07], sy: [.96, 1.06] },
        protractor: { r: [-8, 5], o: [12, 18] },
        sticker: { y: [.6, -1.05], r: [-5, 3], o: [19, 5] },
        "weight-scale": { y: [.9, -.35], sx: [1.03, .98], sy: [.94, 1.04] },
      };
      function motionFor(svg, icon, variant) {
        if (icon.style !== "line" || variant !== "fill") return icon;
        const targets = new Set([...svg.querySelectorAll("[data-l]")].map(el => el.getAttribute("data-l")));
        const effects = [icon.line.fx].flat();
        if (effects.some(fx => [fx.fill?.on ?? fx.on ?? "all"].flat(Infinity).some(name => targets.has(name))))
          return icon;
        const pose = solidPoses[icon.name] ?? { s: [.95, 1.07], y: [.55, -.6] };
        return { ...icon, line: { ...icon.line, fx: { t: "keys", on: "all", o: [12, 12], ms: 320, ...pose } } };
      }
      export function mountIcon(host, icon, { size, color, variant }) {
        const id = uid();
        const layered = icon.style == null;
        const hexAlpha = layered && color?.length === 9;
        if (layered) icon = {
          name: icon.name, target: icon.target, draw: icon.draw,
          viewBox: "-2.5 -5.5 36 36",
          markup: renderInner(icon, { k: "__K__" }),
        };
        host.innerHTML = toSvg(icon, {
          size, color: hexAlpha ? color.slice(0, 7) : color, id, variant,
          attrs: hexAlpha ? { opacity: parseInt(color.slice(7), 16) / 255 } : {},
        });
        const svg = host.firstElementChild;
        return animate(svg, motionFor(svg, icon, variant), { variant });
      }
    `
    )

    const bases = new Map()
    const badges = new Map()
    const variable = (map, key, prefix) => {
      if (!map.has(key)) map.set(key, `${prefix}${map.size}`)
      return map.get(key)
    }
    for (const icon of layered) {
      const base = variable(bases, icon.file, "base")
      const imports = [[icon.file, base]]
      let code = base
      if (icon.badge === "off") {
        code = `withSlash(${base},slash)`
      } else if (icon.base) {
        const badge = variable(badges, icon.badge, "badge")
        imports.push([`badges/${icon.badge}.js`, badge])
        code = `withBadge(${base},${badge})`
      }
      add(icon.name, "layered", code, imports)
    }
    for (const { name, moves, ms, markup } of twoTone) {
      add(
        name,
        "two-tone",
        `duo(${JSON.stringify(name)},${JSON.stringify(markup)},${JSON.stringify(moves ?? {})},${ms ?? 0})`
      )
    }
    for (const { name, w, fx, enter, tone } of line) {
      add(
        name,
        "line",
        `line(${JSON.stringify(name)},${JSON.stringify({ name, w, fx, enter, tone })})`
      )
    }
    for (const [prefix, group] of groups) {
      const imports = Array.from(
        group.imports,
        ([file, name]) => `import ${name} from ${modulePath(join(root, file))};`
      )
      entry(
        prefix,
        `
        import { withBadge, withSlash } from ${core("compose.js")};
        import { duo } from ${core("duotone.js")};
        import { line } from ${core("line.js")};
        import slash from ${modulePath(join(root, "badges", "_slash.js"))};
        ${imports.join("\n")}
        export const icons = { ${group.icons.join(",\n")} };
      `
      )
    }

    const result = await Bun.build({
      entrypoints: entries,
      outdir: buildDir,
      naming: { entry: "[name].[ext]" },
      splitting: true,
      target: "browser",
      minify: true,
    })
    if (!result.success) throw new AggregateError(result.logs)
    return Object.fromEntries(
      await Promise.all(
        result.outputs.map(async (file) => [
          basename(file.path),
          `/*!\n${license.trim()}\n*/\n${await file.text()}`,
        ])
      )
    )
  } finally {
    if (dirname(buildDir) === resolve(dir))
      rmSync(buildDir, { recursive: true, force: true })
    for (const file of entries) rmSync(file, { force: true })
    rmdirSync(dir)
  }
}
