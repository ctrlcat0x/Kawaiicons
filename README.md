# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Refresh the catalogs

Run the importer from this project with Bun and the directory containing the Keyline, Kubai, and SVGL reference projects.

```sh
bun scripts/import-catalog.mjs "<reference directory>"
```

The importer produces the searchable indexes and compressed SVG packs in `data/catalog`. Keyline and Kubai stay separate on disk. The public browser merges matching names and exposes the available styles. Kubai previews use the source renderers to export static artwork. SVGL retains source categories, variants, wordmarks, and product metadata. The source artwork notices are stored alongside the packs.
