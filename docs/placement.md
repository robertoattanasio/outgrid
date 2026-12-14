# data-og-col, data-og-row

Where an element sits on the grid: `data-og-col` writes `grid-column`, `data-og-row` writes `grid-row`.

```ts
"data-og-col"?: string;
"data-og-row"?: string;
```

```tsx
<section data-og="grid">
  <p data-og-col="1/-1 768:2/7" data-og-row="3">
    …
  </p>
  <div data-og-col="7/frame-end" data-og-row="4 768:3">
    …
  </div>
</section>
```

| Value         | Means                               |
| ------------- | ----------------------------------- |
| `3/7`         | from line 3 to line 7               |
| `1/-1`        | from the first line to the last     |
| `3`           | starts at line 3, one track         |
| `span-4`      | four tracks, placed by the grid     |
| `7/frame-end` | from line 7 to the end of the frame |

## Lines

Numbers count the lines of the grid, not the columns. A grid of 12 columns has 13 lines: the first line, then one after each column. So the whole frame is `1/13`, columns 1 to 6 are `1/7`, and the last column is `12/13`.

`-1` is the last line, `-2` the one before it: counting from the end doesn't need to know how many columns there are, so `1/-1` is the whole frame at every breakpoint.

The named lines of the grid work too: `frame-start`, `frame-end`.

## span

`span-4` says how many tracks the element takes, not where it starts: the grid places it after the ones before it. It is for a list whose items flow one after another, where no item knows its own position:

```tsx
<ul data-og="subgrid">
  {TOOL.map((tool) => (
    <li key={tool.name} data-og-col="span-12 768:span-6 1080:span-3">
      …
    </li>
  ))}
</ul>
```

For an element whose position is known, the lines say it better: `2/7` is read at a glance, `span-5` is not.

## Behavior

- These rules are generated after `data-og-break`, so they decide the columns of an element that breaks out to the view: `data-og-break="view-start" data-og-col="1/7"` reaches the view at the start and stops at line 7.
- Values are read from the sources, so they must be written in full in the markup or in the data: see [how the compiler reads them](./attribute.md#values-read-from-the-sources).
- A value the compiler can't read is skipped, with no message. A value that is not a line of the grid is written and ignored by the browser.
- What an element does beyond its place on the grid stays in its own CSS, which always wins over the attribute.
