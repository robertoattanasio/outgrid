# Custom properties

The [config](./config.md) fills these on `:root`, one declaration per breakpoint. They are what every rule computes with.

| Property         | Type        | Required | Default                                                           |                                                 |
| ---------------- | ----------- | -------- | ----------------------------------------------------------------- | ----------------------------------------------- |
| `--og-columns`   | `<integer>` |          | `column`                                                          | number of columns                               |
| `--og-max-width` | `<length>`  |          | `frame.maxWidth`                                                  | width of the frame, without the padding         |
| `--og-padding`   | `<length>`  |          | `frame.padding`                                                   | space between the frame and the screen edges    |
| `--og-gutter-x`  | `<length>`  |          | `gutter.x`                                                        | gap between columns                             |
| `--og-gutter-y`  | `<length>`  |          | `gutter.y`                                                        | gap between rows                                |
| `--og-frame-gap` | `<length>`  |          | `max(var(--og-padding), calc((100vw - var(--og-max-width)) / 2))` | distance from the frame edge to the screen edge |

- `--og-frame-gap` is computed, not meant to be set. `data-og="grid"` computes it again on itself, so it follows overrides of `--og-max-width` and `--og-padding` set on the grid.
- `--og-frame-gap` assumes the grid is as wide as the screen and centred.

## One grid at a time

The properties stay the way to change one grid instead of all of them: set them on the element, and that grid and what's inside it follow.

Three of them have an attribute, so a local change needs no CSS:

| Attribute          | Sets            |
| ------------------ | --------------- |
| `data-og-columns`  | `--og-columns`  |
| `data-og-gutter-x` | `--og-gutter-x` |
| `data-og-gutter-y` | `--og-gutter-y` |

```tsx
<section data-og="grid" data-og-columns="6 768:12" data-og-gutter-y="0">
  …
</section>
```

Their values are read from the sources, like [the placement attributes](./attribute.md#values-read-from-the-sources): a number for the columns, a CSS length without spaces for the gutters.

Everything else is set in the component's own CSS, which always wins over the generated rules:

```css
.narrow {
  --og-max-width: 60rem;
  --og-gutter-x: calc(1rem + 2px);
}
```
