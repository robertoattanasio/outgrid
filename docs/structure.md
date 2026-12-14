# data-og

The structure of an element: whether it holds the frame, and whether it has columns.

```ts
"data-og"?: "grid" | "subgrid" | "container" | "none";
```

| Value       | Does                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| `grid`      | the frame grid: centred, capped, padded, with `--og-columns` columns between `frame-start` and `frame-end` |
| `subgrid`   | spans the frame of its parent grid and shares its columns                                                  |
| `container` | centred, capped and padded like the grid, without columns                                                  |
| `none`      | none of the above, to switch a structure off at a breakpoint                                               |

```tsx
<main data-og="grid">
  <section data-og="subgrid">…</section>
</main>
```

## grid

| Property                | Value                                                        |
| ----------------------- | ------------------------------------------------------------ |
| `width`                 | `100%`                                                       |
| `max-width`             | `calc(var(--og-max-width) + var(--og-padding) * 2)`          |
| `margin-inline`         | `auto`                                                       |
| `padding-inline`        | `var(--og-padding)`                                          |
| `display`               | `grid`                                                       |
| `column-gap`            | `var(--og-gutter-x)`                                         |
| `row-gap`               | `var(--og-gutter-y)`                                         |
| `grid-template-columns` | `--og-columns` columns of `minmax(0, 1fr)`, with named lines |
| `--og-frame-gap`        | computed again on the grid itself                            |

### Lines

```
[frame-start] [col-start] 1fr [col-end] [col-start] 1fr [col-end] … [frame-end]
```

| Line            |                                 |
| --------------- | ------------------------------- |
| `frame-start`   | the start edge of the frame     |
| `frame-end`     | the end edge of the frame       |
| `col-start <n>` | the start of column `n`, from 1 |
| `col-end <n>`   | the end of column `n`, from 1   |

Numbers in `data-og-col` count the lines of the grid, not the columns: 12 columns have 13 lines, so the whole frame is `1/13`, or `1/-1`. See [placement](./placement.md).

### Behavior

- Every direct child spans the whole frame, from `frame-start` to `frame-end`, unless it sets its own columns.
- The grid recomputes `--og-frame-gap` on itself, so an override of `--og-max-width` or `--og-padding` set on the grid is followed by its breakouts.

## subgrid

A child of a grid that spans the frame and hands the grid's columns down to its own children: a section, a card, a list whose content stays on the columns of the page.

| Property                | Value                |
| ----------------------- | -------------------- |
| `grid-column-start`     | `frame-start`        |
| `grid-column-end`       | `frame-end`          |
| `display`               | `grid`               |
| `row-gap`               | `var(--og-gutter-y)` |
| `grid-template-columns` | `subgrid`            |

### Behavior

- Its children are placed on the columns of the parent grid, with its gutter: `col-start 3`, `frame-end` and the other lines keep their names.
- Breakouts work inside it: `data-og-break` reads `--og-frame-gap` from the parent grid and reaches the view.
- The rows are its own: `row-gap` is `--og-gutter-y`, as in the grid.
- It can be narrower than the frame: give it its own `data-og-col`, and its children use the columns it spans.
- Subgrids nest: a subgrid inside a subgrid keeps the same columns.

## container

The frame without columns: the same width, the same centring, the same padding, for a block that lays its content out its own way.

| Property         | Value                                               |
| ---------------- | --------------------------------------------------- |
| `width`          | `100%`                                              |
| `max-width`      | `calc(var(--og-max-width) + var(--og-padding) * 2)` |
| `margin-inline`  | `auto`                                              |
| `padding-inline` | `var(--og-padding)`                                 |

## none

Every property the other values set goes back to what it was before Outgrid, with `revert-layer`. It is how a structure is switched off at a breakpoint:

```tsx
<section data-og="grid 768:none">…</section>
```
