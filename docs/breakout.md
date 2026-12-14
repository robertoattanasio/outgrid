# data-og-break

Whether an element stays on the frame or breaks out of it, to the view: for a child of a `data-og="grid"` or of a `data-og="subgrid"`.

```ts
"data-og-break"?: "view" | "view-start" | "view-end" | "frame";
```

| Value        | Columns                     | Margins                              |
| ------------ | --------------------------- | ------------------------------------ |
| `view`       | `frame-start` / `frame-end` | `-var(--og-frame-gap)` on both sides |
| `view-start` | starts at `frame-start`     | `-var(--og-frame-gap)` at the start  |
| `view-end`   | ends at `frame-end`         | `-var(--og-frame-gap)` at the end    |
| `frame`      | `frame-start` / `frame-end` | back to the element's own            |

```tsx
<section data-og="grid">
  <img data-og-break="view 768:frame" src="/cover.webp" alt="" />
  <img data-og-break="view-start" data-og-col="1/7" src="/left.webp" alt="" />
</section>
```

## Behavior

- `view` spans the frame, then negative margins push it out by `--og-frame-gap` on each side, to the screen edges.
- `frame` puts an element back on the frame, cancelling a breakout, for example at a breakpoint.
- `view-start` and `view-end` reach the view on one side. The other line is the element's, set with [`data-og-col`](./placement.md): `data-og-break="view-start" data-og-col="1/7"`.
- `data-og-col` is generated after the breakouts, so it decides the columns of an element that breaks out.
- Margins are logical (`margin-inline-start`, `margin-inline-end`): in right-to-left layouts the start is on the right.
- `--og-frame-gap` uses `100vw`, which includes the vertical scrollbar where it takes space: an element on the view can then overflow horizontally by half the scrollbar width.
- An element on the view usually brings its own content back to the frame with [`data-og-pad`](./frame-padding.md).
