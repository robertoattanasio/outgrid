# Output

The compiler writes three files, each where `output` says, or at the root of the project. Missing folders are created, and a file is written only when its content changes. The compiler never reads these files back, even when they match `source`.

| File   | Key             | Default        | Holds                                             | Used by                    |
| ------ | --------------- | -------------- | ------------------------------------------------- | -------------------------- |
| CSS    | `output.css`    | `outgrid.css`  | custom properties, attribute rules, media queries | the main stylesheet, once  |
| Types  | `output.type`   | `outgrid.d.ts` | the types of the attributes with fixed values     | TypeScript, never imported |
| Config | `output.config` | `outgrid.ts`   | the breakpoints, as values the code can read      | the project's code         |

`output.config` takes the path of the file and the name of the variable, both optional: `{ path: "src/config/outgrid.config.ts", name: "OUTGRID" }`. The name defaults to `OUTGRID` and must be a JavaScript name.

Types and config are two files because they work in two different ways: the config is a value the code imports, the types are global and nobody imports them.

## CSS

Imported once, from the main stylesheet, after the layers it must follow:

```css
@layer base, components, outgrid;

@import "./outgrid.css";
```

Everything is inside `@layer outgrid`, and every selector sits under `:where()`:

```css
@layer outgrid {
  :where([data-og-break~="view"]) {
    grid-column-start: frame-start;
    grid-column-end: frame-end;
    margin-inline-start: calc(var(--og-frame-gap) * -1);
    margin-inline-end: calc(var(--og-frame-gap) * -1);
  }

  @media (width >= 768px) {
    :where([data-og-break~="768:frame"]) {
      grid-column-start: frame-start;
      grid-column-end: frame-end;
      margin-inline-start: revert-layer;
      margin-inline-end: revert-layer;
    }
  }
}
```

- `~=` matches one word of the attribute, so values combine freely in one attribute.
- The order is: custom properties, children of the grid, then `data-og`, `data-og-break`, `data-og-pad` and the attributes read from the sources, each with its base rules and then its breakpoints in the order of the config.
- The CSS is written in a file, not injected: it can be read, diffed and inspected in DevTools.

## Types

The file adds the attributes with fixed values to the types of React:

```ts
declare module "react" {
  interface AriaAttributes {
    "data-og"?: OutgridStructure;
    "data-og-break"?: OutgridBreak;
    "data-og-pad"?: OutgridPad;
  }
}
```

This is a module augmentation: it isn't imported, and it is global. As soon as TypeScript reads the file, every JSX element of the project, HTML or SVG, accepts these attributes with their values, with autocomplete and errors in the editor: `<div data-og="gird">` is an error anywhere.

Each type lists the base value and the breakpoint values in ascending order, each optional: `"view" | "view 768:frame" | "768:view" | …`. They are template literal types, so the file stays short. A typo, an unknown breakpoint or breakpoints out of order are errors in the editor.

TypeScript applies it only if it reads the file, so the file must be inside what the project's `tsconfig.json` includes. In most projects `include` is `["src"]`, and the default, at the root, is outside it. Either set `output.type` inside `src`, or add the file to `include`:

```json
{
  "include": ["src", "outgrid.d.ts"]
}
```

If TypeScript doesn't read it, nothing breaks: the attributes work the same in the browser, only the editor stops suggesting and checking them.

The attributes read from the sources are not typed: their values are free.

## Config

The breakpoints of the config, resolved by the compiler, as a value the code imports. The code never reads the config written by hand.

```ts
const OUTGRID: {
  breakpoint: Record<string, string>;
  media: Record<string, string>;
};
```

| Field        | Type                     |                                                      |
| ------------ | ------------------------ | ---------------------------------------------------- |
| `breakpoint` | `Record<string, string>` | each breakpoint's width, as in the config: `"768px"` |
| `media`      | `Record<string, string>` | each breakpoint's query: `"(width >= 768px)"`        |

The keys are the names of the breakpoints, and the name of the variable is `output.config.name`.

```ts
import { OUTGRID } from "~/config/outgrid.config";

OUTGRID.breakpoint[768]; // "768px"
OUTGRID.media[768]; // "(width >= 768px)"
```

`media` is the query ready to be used in a stylesheet (`@media ${OUTGRID.media[768]}`), in `matchMedia` or in an animation. This file is the project's only source of breakpoints: a project that had its own reads them from here.

It is generated: it is overwritten at every run, and it is not edited by hand.
