# data-og-pad

Padding as wide as the distance between the frame and the screen edge, `--og-frame-gap`: it brings the content of an element that reaches the view back onto the frame.

```ts
"data-og-pad"?: "frame" | "frame-start" | "frame-end" | "none";
```

| Value         | Does                                  |
| ------------- | ------------------------------------- |
| `frame`       | padding up to the frame on both sides |
| `frame-start` | at the start                          |
| `frame-end`   | at the end                            |
| `none`        | no padding from Outgrid               |

```tsx
<section data-og="grid">
  <div data-og-break="view" data-og-pad="frame" className={CSS_BAND}>
    …
  </div>
</section>
```

## Behavior

- The band reaches the screen edges, its background with it, and its content starts where the frame starts.
- On a `data-og="subgrid"` that also breaks out to the view, the padding keeps its columns aligned with the page.
- `none` reverts the padding, to switch it off at a breakpoint: `frame 768:none`.
- Padding is logical (`padding-inline-start`, `padding-inline-end`).
- It is independent of the structure and of the breakout: the three attributes can sit on the same element.
