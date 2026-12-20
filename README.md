# Outgrid

Outgrid is a layout foundation for pages that need both a readable content width and elements that can stretch to the edges of the screen. One config declares the frame, the columns, the gutters and the breakpoints; the markup declares where each element sits, in data attributes; a compiler reads both and writes the CSS, the TypeScript types and the breakpoints the code reads. Nothing runs in the browser.

Package: [npmjs.com/package/outgrid](https://www.npmjs.com/package/outgrid)

Documentation: [dev.robertoattanasio.com/en/outgrid](https://dev.robertoattanasio.com/en/outgrid)

## Installation

```sh
npm install outgrid
```

With Vite, the config is the argument of the plugin, in `vite.config.ts`:

```ts
import { outgrid } from "outgrid/vite";

export default defineConfig({
  plugins: [
    outgrid({
      breakpoint: { 768: "768px", 1080: "1080px" },
      frame: { maxWidth: "90rem", padding: { base: "1rem", 768: "1.5rem" } },
      column: { base: 4, 768: 12 },
      gutter: { x: "clamp(0.5rem, 2.2vw, 2rem)", y: "clamp(0.5rem, 2.2vw, 2rem)" },
      source: ["src/**/*.{ts,tsx}"],
      output: {
        css: "src/css/outgrid.css",
        type: "src/gen/outgrid.d.ts",
        config: { path: "src/config/outgrid.config.ts" },
      },
    }),
  ],
});
```

Then import the generated CSS once, from the main stylesheet, after the layers it must follow:

```css
@layer base, components, outgrid;

@import "./outgrid.css";
```

Outgrid ships no CSS of its own: the only CSS is the one compiled from the project's config. Without a config there is nothing.

## API

Two words name the two widths Outgrid works with. The **frame** is the readable width of the content: centred, capped at the max width, kept off the edges by the padding. The **view** is the full width of the screen. Outgrid provides the grid and the container, which hold the frame, values that take an element out to the view, and padding that brings its content back to the frame. Every value can change per breakpoint, in the attribute itself: `data-og-break="view 768:frame"`.

- [Config](./docs/config.md): breakpoints, frame, columns, gutters, sources, output
- [Attributes](./docs/attribute.md): the syntax, the valid values, how the compiler reads them
- [data-og](./docs/structure.md): `grid`, `subgrid`, `container`, `none`
- [data-og-break](./docs/breakout.md): `view`, `view-start`, `view-end`, `frame`
- [data-og-pad](./docs/frame-padding.md): `frame`, `frame-start`, `frame-end`, `none`
- [data-og-col, data-og-row](./docs/placement.md): where an element sits on the grid
- [Custom properties](./docs/custom-properties.md): what the config fills, and how to change one grid locally
- [Output](./docs/output.md): the three generated files
- [Integration](./docs/integration.md): the Vite plugin and the CLI
- [Tailwind CSS](./docs/tailwind.md)
- [Migration from 1.x](./docs/migration.md)

## Contributing

See the [contributing guide](https://github.com/robertoattanasio/.github/blob/master/CONTRIBUTING.md): how to report a bug, write an issue and submit a pull request.

## License

[MIT](./LICENSE)
