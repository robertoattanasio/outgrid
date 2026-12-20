# outgrid

## 2.0.3

### Patch Changes

- e1cec33: Docs: the rules for agents move to `AGENTS.md`, and the README links the contributing guide.

## 2.0.2

### Patch Changes

- 2c5f0ce: Shared tooling: the scripts, the Prettier and ESLint configs and the release workflow now come from `@robertoattanasio/tools`.

## 2.0.1

### Patch Changes

- 5d8e71f: The source files are reorganised: the compiler is split by role in `src/compiler` (`compile.ts`, `compile.helper.ts`, `compile.constant.ts`, `compile.type.ts`). Nothing changes in the API or in what is generated.

## 2.0.0

### Major Changes

- a5dd0e6: A layout foundation: the classes become a config, a compiler and data attributes.

  - The config declares breakpoints, frame, columns and gutters, inline in the Vite plugin or in a file read by the CLI.
  - The markup declares the layout in `data-og`, `data-og-break`, `data-og-pad`, `data-og-col`, `data-og-row`, `data-og-columns` and `data-og-gutter-x` / `-y`, with the breakpoints inside the value.
  - The compiler writes the CSS, the TypeScript types of the attributes and the breakpoints the code reads.
  - New entries: `outgrid/vite`, `outgrid/config` and the `outgrid` CLI. The package ships no CSS and no runtime.
  - The Tailwind CSS entry is removed: a project using Tailwind declares the same breakpoints in `@theme`.

### Patch Changes

- d489b9f: The docs moved to [dev.robertoattanasio.com/en/outgrid](https://dev.robertoattanasio.com/en/outgrid).
- 6df92e2: The docs ship in the package and can be imported: `outgrid/README.md`, `outgrid/docs/*`, `outgrid/package.json`. Every page of the API opens with its types: the config, the Vite plugin, the CLI, `defineOutgrid`, the attributes, the custom properties and `OUTGRID`.

## 2.0.0-next.1

### Patch Changes

- The docs ship in the package and can be imported: `outgrid/README.md`, `outgrid/docs/*`, `outgrid/package.json`. Every page of the API opens with its types: the config, the Vite plugin, the CLI, `defineOutgrid`, the attributes, the custom properties and `OUTGRID`.

## 2.0.0-next.0

### Major Changes

- A layout foundation: the classes become a config, a compiler and data attributes.

  - The config declares breakpoints, frame, columns and gutters, inline in the Vite plugin or in a file read by the CLI.
  - The markup declares the layout in `data-og`, `data-og-break`, `data-og-pad`, `data-og-col`, `data-og-row`, `data-og-columns` and `data-og-gutter-x` / `-y`, with the breakpoints inside the value.
  - The compiler writes the CSS, the TypeScript types of the attributes and the breakpoints the code reads.
  - New entries: `outgrid/vite`, `outgrid/config` and the `outgrid` CLI. The package ships no CSS and no runtime.
  - The Tailwind CSS entry is removed: a project using Tailwind declares the same breakpoints in `@theme`.
