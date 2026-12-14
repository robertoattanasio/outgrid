# Config

One config declares the layout of the project. Outgrid has no default values: they are the project's, and a missing one is an error of the compiler.

With Vite the config is written inline, as the argument of the plugin, in `vite.config.ts`. Without Vite it is a file, read by the CLI: see [Integration](./integration.md).

```ts
type OutgridConfig<Breakpoint extends string | number = string> = {
  breakpoint: Record<Breakpoint, string>;
  frame: { maxWidth: OutgridValue<Breakpoint, string>; padding: OutgridValue<Breakpoint, string> };
  column: OutgridValue<Breakpoint, number>;
  gutter: { x: OutgridValue<Breakpoint, string>; y: OutgridValue<Breakpoint, string> };
  source: string[];
  output?: { css?: string; type?: string; config?: { path?: string; name?: string } };
};

type OutgridValue<Breakpoint extends string | number, Value> =
  Value | ({ base: Value } & { [Name in Breakpoint]?: Value });
```

`Breakpoint` is inferred from the keys of `breakpoint`: a value per breakpoint only accepts those keys, so `padding: { base: "1rem", 760: "1.5rem" }` is an error in the editor when the breakpoint is `768`.

| Option               | Type                               | Required | Default        |                                                                             |
| -------------------- | ---------------------------------- | -------- | -------------- | --------------------------------------------------------------------------- |
| `breakpoint`         | `Record<Breakpoint, string>`       | yes      |                | named widths, in ascending order. The names are free: `768`, `md`, `tablet` |
| `frame.maxWidth`     | `OutgridValue<Breakpoint, string>` | yes      |                | the width of the frame                                                      |
| `frame.padding`      | `OutgridValue<Breakpoint, string>` | yes      |                | the distance of the frame from the screen edges                             |
| `column`             | `OutgridValue<Breakpoint, number>` | yes      |                | the number of columns of the grid                                           |
| `gutter.x`           | `OutgridValue<Breakpoint, string>` | yes      |                | the gap between columns                                                     |
| `gutter.y`           | `OutgridValue<Breakpoint, string>` | yes      |                | the gap between rows                                                        |
| `source`             | `string[]`                         | yes      |                | globs of the files the compiler reads for the attributes with free values   |
| `output.css`         | `string`                           |          | `outgrid.css`  | where the CSS goes, see [Output](./output.md)                               |
| `output.type`        | `string`                           |          | `outgrid.d.ts` | where the types of the attributes go                                        |
| `output.config.path` | `string`                           |          | `outgrid.ts`   | where the breakpoints for the code go                                       |
| `output.config.name` | `string`                           |          | `OUTGRID`      | the name of the variable they are exported as                               |

The config only holds layout. Colours, type and spacing stay in the project.

## Breakpoints

A breakpoint is a named viewport width. Values for it apply from that width up: mobile-first. They are the only breakpoints of the layout, in the config, in the attributes, and in the code through the generated config.

Breakpoints are viewport widths only: container queries are not covered.

## Values per breakpoint

Every value that can change with the screen takes either one value or a record, `base` being the value below the first breakpoint:

```ts
padding: { base: "1rem", 768: "1.5rem", 1080: "2rem" }
```

A breakpoint without a value keeps the value of the one below it. A record without `base`, or with a key that is not a breakpoint, stops the compiler.

## Valid values

| Key                                                       | Valid                                                                                                       | Not valid                                          |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| a name in `breakpoint`                                    | any word: `768`, `md`, `tablet`                                                                             | `base`, or a name with a space, a colon or a quote |
| a width in `breakpoint`                                   | a length, as in a media query: `768px`, `48rem`, `48em`                                                     | a number without a unit, `var(…)`                  |
| `frame.maxWidth`, `frame.padding`, `gutter.x`, `gutter.y` | a CSS length, as a string: `1.5rem`, `24px`, `clamp(0.5rem, 2.2vw, 2rem)`, `calc(1rem + 2vw)`, `var(--gap)` | a number, a keyword (`none`, `auto`)               |
| `column`                                                  | a whole number from 1 up: `12`                                                                              | `0`, `6.5`, a word                                 |
| `source`                                                  | at least one glob                                                                                           | an empty list                                      |

- The four lengths must be lengths because Outgrid computes with them: the frame gap is `max(padding, (100vw - maxWidth) / 2)`. A keyword or a bare number makes that computation invalid and the browser drops it: the frame loses its width and the breakouts stop working.
- Spaces are fine in the config: `calc(1rem + 2vw)`.
- A zero without a unit (`0`, `0.0`) is written as `0px`, because `0` alone is not valid inside `max()` and `calc()` next to a length. It is the only value Outgrid changes.
- Percentages are not covered: they have not been tried.

## Errors

The config is the only place where the compiler stops, and only when it can't know what to generate: a missing key, a breakpoint named `base` or with a space, a colon or a quote in its name, a breakpoint width that is not a string, a record without `base`, a key that is not a breakpoint, a value in a record that is not a string or a number, an empty `source`, an empty output path, a config name that is not a JavaScript name.

`vite build` and the CLI fail. The dev server writes the error in the terminal and keeps the files it generated last, so the app keeps running while the config is being written.

What the config writes in the CSS is not checked further: a value is written as it is, and the browser ignores what it doesn't understand.

## Example

```ts
outgrid({
  breakpoint: {
    480: "480px",
    768: "768px",
    1080: "1080px",
  },
  frame: {
    maxWidth: "90rem",
    padding: { base: "1rem", 768: "1.5rem" },
  },
  column: { base: 4, 768: 12 },
  gutter: {
    x: "clamp(0.5rem, 2.2vw, 2rem)",
    y: "clamp(0.5rem, 2.2vw, 2rem)",
  },
  source: ["src/**/*.{ts,tsx}"],
  output: {
    css: "src/css/outgrid.css",
    type: "src/gen/outgrid.d.ts",
    config: { path: "src/config/outgrid.config.ts", name: "OUTGRID" },
  },
});
```
