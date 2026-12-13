# Tailwind CSS

Outgrid has no Tailwind entry and no plugin: layout lives in the attributes, and the generated CSS is plain CSS. A project that uses Tailwind imports it like any other:

```css
@import "tailwindcss";
@import "./outgrid.css";
```

So that the variants of the two match, write the breakpoints of the [config](./config.md) in the theme, with the same names:

```css
@theme {
  --breakpoint-768: 768px;
  --breakpoint-1080: 1080px;
}
```

Tailwind's `768:` and Outgrid's `768:` then mean the same width. Names are free on both sides: `md`, `tablet`, a number.

Tailwind utilities override the generated rules on their own: every Outgrid selector sits under `:where()`, in the `outgrid` layer.
