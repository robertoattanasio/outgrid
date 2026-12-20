# outgrid

A layout foundation: a frame grid with full-bleed breakouts, declared in a config and compiled to static CSS, driven by data attributes. Public package on npm.

## Shared rules

What every package shares is written once, in `node_modules/@robertoattanasio/tools/docs/`: [code.md](./node_modules/@robertoattanasio/tools/docs/code.md), [package.md](./node_modules/@robertoattanasio/tools/docs/package.md), [release.md](./node_modules/@robertoattanasio/tools/docs/release.md). Read them first. Below, only what is true in this package.

## Docs

- [README.md](./README.md): install, the two words, links to the docs.
- [docs/](./docs/): one file per part — the config, the attributes, each attribute, the custom properties, the output, the integrations, Tailwind CSS, the migration from 1.x —.

Read the relevant doc before changing the package. When an attribute, a value or a config key changes, update its doc in the same change.

## Structure

```
src/
  config.ts               defineOutgrid and the config types, "outgrid/config"
  vite.ts                 the Vite plugin, "outgrid/vite"
  cli.ts                  the CLI, "npx outgrid"
  compiler/
    compile.ts            the compiler: config and sources → CSS, types, config
    compile.helper.ts     the small pure functions it uses: reading a value, writing a rule
    compile.constant.ts   the attributes and what each one declares, the defaults of the output
    compile.type.ts       its internal types
docs/
```

The package has no `index.ts`: its three entry points sit in `src`, and `compiler/` holds what they run.

## Conventions

- The compiler is one function, `writeOutgrid`; the plugin and the CLI only call it. A change to what is generated is a change to `compile.ts`, or to `compile.constant.ts` when it is what an attribute declares.
- The package ships no CSS and no runtime: everything is generated from the project's config, in `dist` only.
- Attributes are prefixed `data-og`, custom properties `--og-`.
- Everything the CSS computes with goes through custom properties: no hard-coded size in a rule.
- Every selector is wrapped in `:where()` and every rule sits in `@layer outgrid`: a project class always wins.
- A value that doesn't apply at a breakpoint is written as `revert-layer`, so a value fully replaces the one below it.
- Inline properties are logical: `margin-inline`, `padding-inline-start`.
- Only the config can stop the compiler. An attribute value it can't read is skipped without a message. See [docs/attribute.md](./docs/attribute.md).
- Written in TypeScript, built with `tsc`. Vite is an optional peer dependency.
