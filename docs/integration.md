# Integration

| Entry            | For                                                                  |
| ---------------- | -------------------------------------------------------------------- |
| `outgrid/vite`   | the Vite plugin, with the config inline                              |
| `outgrid`        | the CLI, for a project without Vite                                  |
| `outgrid/config` | `defineOutgrid` and the config types, for the config file of the CLI |

The compiler is one function; the plugin and the CLI only call it. The package has no runtime dependency, and Vite is an optional peer dependency.

## Vite

```ts
outgrid<Breakpoint extends string | number>(config: OutgridConfig<Breakpoint>): Plugin
```

| Option   | Type                        | Required | Default |                                       |
| -------- | --------------------------- | -------- | ------- | ------------------------------------- |
| `config` | `OutgridConfig<Breakpoint>` | yes      |         | the config, see [Config](./config.md) |

Returns the Vite plugin.

- Compiles when Vite starts, in dev and in build, and again when a file matching `source` is added, changed or removed.
- The plugin is typed, so the config is checked in `vite.config.ts` and nothing else is needed.
- When `vite.config.ts` changes, Vite restarts and the compiler runs again.
- On `vite build` an error in the config fails the build. In dev it is written in the terminal, and the files generated last are kept.

```ts
import { outgrid } from "outgrid/vite";

export default defineConfig({
  plugins: [outgrid({ … })],
});
```

## CLI

```sh
npx outgrid [file]
```

| Argument | Type     | Required | Default             |                                     |
| -------- | -------- | -------- | ------------------- | ----------------------------------- |
| `file`   | `string` |          | `outgrid.config.ts` | the path of the config file to read |

- Reads the config file and compiles once.
- Without an argument it looks for `outgrid.config.ts`, `outgrid.config.mjs` or `outgrid.config.js` at the root of the project, in this order.
- It reads the default export, or the first export of the file.
- It imports the TypeScript config directly: a `.ts` config needs Node 23.6 or later.

```sh
npx outgrid
npx outgrid config/outgrid.config.ts
```

## Config file

```ts
defineOutgrid<Breakpoint extends string | number>(config: OutgridConfig<Breakpoint>): OutgridConfig<Breakpoint>
```

| Option   | Type                        | Required | Default |                                       |
| -------- | --------------------------- | -------- | ------- | ------------------------------------- |
| `config` | `OutgridConfig<Breakpoint>` | yes      |         | the config, see [Config](./config.md) |

Returns the config as it is: `defineOutgrid` only types it. The types are exported too: `OutgridConfig`, `OutgridValue`.

```ts
import { defineOutgrid } from "outgrid/config";

export default defineOutgrid({ … });
```
