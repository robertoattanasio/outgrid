# Attributes

The markup declares the layout. Each attribute has one role, and its value is a word, or a list of words with a breakpoint prefix, mobile-first:

```tsx
<section data-og="grid">
  <img data-og-break="view 768:frame" src="/cover.webp" alt="" />
  <div data-og="subgrid" data-og-pad="frame">
    …
  </div>
</section>
```

`view 768:frame` reads: on the view below 768, on the frame from 768 up.

```ts
type OutgridAttribute = {
  "data-og"?: "grid" | "subgrid" | "container" | "none";
  "data-og-break"?: "view" | "view-start" | "view-end" | "frame";
  "data-og-pad"?: "frame" | "frame-start" | "frame-end" | "none";
  "data-og-col"?: string;
  "data-og-row"?: string;
  "data-og-columns"?: string;
  "data-og-gutter-x"?: string;
  "data-og-gutter-y"?: string;
};
```

| Prop               | Type                                                | Required | Default |                                                                                     |
| ------------------ | --------------------------------------------------- | -------- | ------- | ----------------------------------------------------------------------------------- |
| `data-og`          | `"grid" \| "subgrid" \| "container" \| "none"`      |          |         | the [structure](./structure.md)                                                     |
| `data-og-break`    | `"view" \| "view-start" \| "view-end" \| "frame"`   |          |         | the [breakout](./breakout.md)                                                       |
| `data-og-pad`      | `"frame" \| "frame-start" \| "frame-end" \| "none"` |          |         | the [frame padding](./frame-padding.md)                                             |
| `data-og-col`      | `string`                                            |          |         | the [columns](./placement.md) it spans: `3/7`, `1/-1`, `span-4`, `7/frame-end`      |
| `data-og-row`      | `string`                                            |          |         | the [rows](./placement.md) it spans, written as `data-og-col`                       |
| `data-og-columns`  | `string`                                            |          |         | the [number of columns](./custom-properties.md) of one grid: `6`                    |
| `data-og-gutter-x` | `string`                                            |          |         | the [gap between columns](./custom-properties.md) of one grid, a CSS length: `2rem` |
| `data-og-gutter-y` | `string`                                            |          |         | the [gap between rows](./custom-properties.md) of one grid, a CSS length: `2rem`    |

Every value can also be written per breakpoint, `"view 768:frame"`: the generated types list those forms too, see [Types](./output.md#types). The first three take a fixed list of values; the others take any value the compiler [finds in the sources](#values-read-from-the-sources).

## Rules

- Each value declares **every property its attribute controls**, so a value at a breakpoint fully replaces the one below. What a value doesn't need goes back to what it was before Outgrid, with `revert-layer`: `768:frame` gives back the margins of `view`, `768:none` everything `grid` had set.
- A breakpoint without a value keeps the value of the one below it.
- The attributes are independent: `data-og="subgrid"` and `data-og-break="view"` can sit on the same element. Where two of them touch the same property, `data-og-break` and `data-og-pad` win over `data-og`, and `data-og-col` wins over both, at any breakpoint.
- A later breakpoint wins over an earlier one, whatever the order inside the attribute.
- Every generated rule sits in `@layer outgrid` with specificity zero, under `:where()`: the component's own CSS, in no layer, always wins over an attribute, whatever the order of the stylesheets.

## Surface and component

Outgrid lays down the surface: the frame, the columns, the breakouts, the padding. Anything else about an element is the component's, written in its own CSS:

```tsx
<section data-og="grid">
  <p className={CSS_TEXT}>…</p>
</section>
```

```css
.text {
  grid-column: 3 / 11;
}
```

A value computed at runtime stays in `style`. A length that needs spaces, which an attribute can't hold, is set as a custom property in the component's CSS.

## Valid values

Only [the config](./config.md#errors) can stop the compiler. An attribute never stops anything: a value the compiler can't read writes no rule, with no message, and the rest of the CSS is generated as usual.

### Fixed values

`data-og`, `data-og-break` and `data-og-pad` have a fixed list of values, so their rules are generated for every breakpoint, whether they are used or not.

They are checked by TypeScript, through the [generated types](./output.md#types): a wrong value, `data-og="gird"`, is an error in the editor. The types want the base first and the breakpoints in ascending order; the CSS doesn't depend on that order. Without TypeScript a wrong value matches no rule and nothing happens.

### Values read from the sources

The other five attributes take any value, so the compiler reads the files in `source` and writes one rule for each value it finds. It reads the text, it doesn't run the code:

| Written as                                                      | Found |
| --------------------------------------------------------------- | ----- |
| `data-og-col="2/5"`, `data-og-col='2/5'`, `data-og-col={"2/5"}` | yes   |
| `{ "data-og-col": "2/5" }` in data                              | yes   |
| ``data-og-col={`${start}/7`}``, `data-og-col={value}`           | no    |

A value that comes from data is written in the data, under the attribute's name, and spread on the element:

```tsx
const TOOL = [{ name: "Vite", layout: { "data-og-col": "1/-1 768:span-7" } }];

<li {...tool.layout}>…</li>;
```

A value is `value` or `breakpoint:value`, and a space separates one from the next. A value with a breakpoint that is not in the config is skipped.

| Attribute                              | Valid                                                                                                                                                    | Skipped                                                      | Written, ignored by the browser                 |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------- |
| `data-og-col`, `data-og-row`           | one line, or `start/end`. A line is a whole number (`3`, `-1` counts from the end), `span-4`, or a name in lowercase letters and hyphens (`frame-start`) | three parts (`1/7/9`), a name with a digit (`col-start-3`)   | line `0`, a name that is not a line of the grid |
| `data-og-columns`                      | a whole number from 1 up                                                                                                                                 | `6.5`, a word                                                | `0`                                             |
| `data-og-gutter-x`, `data-og-gutter-y` | a CSS length without spaces: `2rem`, `clamp(0.5rem,2vw,2rem)`, `calc(1rem*2)`, `var(--gap)`                                                              | a value with `;`, `{`, `}`, quotes or unbalanced parentheses | a word that is not a length                     |

- A value has no spaces, because a space separates the breakpoints. `calc(1rem + 2px)` can't be written in an attribute: set `--og-gutter-x` in the component's CSS instead.
- A named line followed by a number, `col-start 3`, can't be written either: use the line number.
