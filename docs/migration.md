# Migration from 1.x

1.x is a set of CSS classes, set up through custom properties on `:root`. v2 declares the layout in a config, compiles it, and reads the markup for the rest. The words, the custom properties and what every value does are the same.

| 1.x                                                              | v2                                                                       |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `@import "outgrid"`                                              | the plugin or the CLI, then `@import "./outgrid.css"`                    |
| `@import "outgrid/tailwind"`                                     | the same, and the breakpoints in `@theme`: see [Tailwind](./tailwind.md) |
| `:root { --og-max-width: … }`                                    | `frame.maxWidth` in the config                                           |
| `:root { --og-padding: … }`                                      | `frame.padding`                                                          |
| `:root { --og-columns: … }`                                      | `column`                                                                 |
| `:root { --og-gutter-x: …, --og-gutter-y: … }`                   | `gutter.x`, `gutter.y`                                                   |
| `@media … { :root { --og-columns: … } }`                         | `column: { base, 768 }`, with `768` in `breakpoint`                      |
| `class="og-grid"`                                                | `data-og="grid"`                                                         |
| `class="og-subgrid"`                                             | `data-og="subgrid"`                                                      |
| `class="og-container"`                                           | `data-og="container"`                                                    |
| `class="og-view"`, `og-view-start`, `og-view-end`, `og-frame`    | `data-og-break="view"`, `view-start`, `view-end`, `frame`                |
| `class="og-pad-frame"`, `og-pad-frame-start`, `og-pad-frame-end` | `data-og-pad="frame"`, `frame-start`, `frame-end`                        |
| `md:og-frame`, as a variant of the Tailwind entry                | `data-og-break="view md:frame"`                                          |
| `grid-column: 3 / 7` in the project's CSS                        | stays, or moves to `data-og-col="3/7"`                                   |

## Steps

1. Install the plugin and write the config: the values on `:root` become `frame`, `column` and `gutter`, the project's breakpoints become `breakpoint`.
2. Point `output` where the three files should go, and `source` at the files that hold the markup.
3. Replace `@import "outgrid"` with the generated CSS, and declare the `outgrid` layer after the project's own.
4. Replace the classes with the attributes, one section at a time.
5. Move the breakpoints the project kept on its side to the generated config, so there is one source: see [Output](./output.md#config).

What doesn't move: `grid-column` written in a component's CSS keeps working, it only stops being the only way to place an element. A class of the project still wins over any attribute.

1.x stays published and keeps working: each project moves when it's migrated.
