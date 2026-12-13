# Tailwind CSS

Outgrid has no Tailwind entry and no plugin: layout lives in the attributes, and the generated CSS is plain CSS. A project that uses Tailwind imports it after Tailwind, and declares where its layer goes:

```css
@layer theme, base, components, outgrid, utilities;

@import "tailwindcss";
@import "./outgrid.css";
```

## The layer order

The first line is required. Tailwind keeps everything in cascade layers, and between layers the one declared last wins, whatever the specificity of the rules. Without that line the `outgrid` layer is declared last, by the import, and a generated rule beats any utility on the same property: `px-0` would lose to `data-og-pad`.

The line puts `outgrid` after `components` and before `utilities`:

- after `base`, or Tailwind's reset would win: it sets `margin: 0` on every element, and the grid is centred with `margin-inline: auto`;
- before `utilities`, so a utility on the same property wins over an attribute.

It must come before `@import "tailwindcss"`: the order of the layers is set by the first statement that names them.

## The breakpoints

So that the variants of the two match, write the breakpoints of the [config](./config.md) in the theme, with the same names:

```css
@theme {
  --breakpoint-768: 768px;
  --breakpoint-1080: 1080px;
}
```

Tailwind's `768:` and Outgrid's `768:` then mean the same width. Names are free on both sides: `md`, `tablet`, a number.
