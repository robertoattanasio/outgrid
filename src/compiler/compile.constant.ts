import { readFree, readLine, toLength } from "./compile.helper.js";
import type { Declaration } from "./compile.type.js";

export const SOURCE_PATTERN = /(data-og-(?:columns|col|row|gutter-x|gutter-y))["']?\s*[:=]\s*\{?\s*(["'`])([^"'`]*)\2/g;

export const SOURCE_ATTRIBUTE: Record<string, (value: string) => Declaration | null> = {
  "data-og-columns": (value) => {
    return /^\d+$/.test(value) ? { "--og-columns": value } : null;
  },
  "data-og-gutter-x": (value) => {
    return readFree(value) ? { "--og-gutter-x": toLength(value) } : null;
  },
  "data-og-gutter-y": (value) => {
    return readFree(value) ? { "--og-gutter-y": toLength(value) } : null;
  },
  "data-og-col": (value) => {
    const line = readLine(value);

    return line ? { "grid-column": line } : null;
  },
  "data-og-row": (value) => {
    const line = readLine(value);

    return line ? { "grid-row": line } : null;
  },
};

export const OUTPUT = { css: "outgrid.css", type: "outgrid.d.ts", config: "outgrid.ts", name: "OUTGRID" };

const REVERT = "revert-layer";

export const FRAME_GAP = "max(var(--og-padding), calc((100vw - var(--og-max-width)) / 2))";

const VIEW_MARGIN = "calc(var(--og-frame-gap) * -1)";

export const CHILD: Declaration = {
  "grid-column-start": "frame-start",
  "grid-column-end": "frame-end",
};

export const ATTRIBUTE: { name: string; type: string; value: Record<string, Declaration> }[] = [
  {
    name: "data-og",
    type: "OutgridStructure",
    value: {
      grid: {
        "--og-frame-gap": FRAME_GAP,
        width: "100%",
        "max-width": "calc(var(--og-max-width) + var(--og-padding) * 2)",
        "margin-inline": "auto",
        "padding-inline": "var(--og-padding)",
        display: "grid",
        "column-gap": "var(--og-gutter-x)",
        "row-gap": "var(--og-gutter-y)",
        "grid-template-columns":
          "[frame-start] repeat(var(--og-columns), [col-start] minmax(0, 1fr) [col-end]) [frame-end]",
      },
      subgrid: {
        ...CHILD,
        width: REVERT,
        "max-width": REVERT,
        "margin-inline": REVERT,
        "padding-inline": REVERT,
        display: "grid",
        "column-gap": REVERT,
        "row-gap": "var(--og-gutter-y)",
        "grid-template-columns": "subgrid",
      },
      container: {
        width: "100%",
        "max-width": "calc(var(--og-max-width) + var(--og-padding) * 2)",
        "margin-inline": "auto",
        "padding-inline": "var(--og-padding)",
        display: REVERT,
        "column-gap": REVERT,
        "row-gap": REVERT,
        "grid-template-columns": REVERT,
      },
      none: {
        width: REVERT,
        "max-width": REVERT,
        "margin-inline": REVERT,
        "padding-inline": REVERT,
        display: REVERT,
        "column-gap": REVERT,
        "row-gap": REVERT,
        "grid-template-columns": REVERT,
      },
    },
  },
  {
    name: "data-og-break",
    type: "OutgridBreak",
    value: {
      view: {
        ...CHILD,
        "margin-inline-start": VIEW_MARGIN,
        "margin-inline-end": VIEW_MARGIN,
      },
      "view-start": {
        ...CHILD,
        "margin-inline-start": VIEW_MARGIN,
        "margin-inline-end": REVERT,
      },
      "view-end": {
        ...CHILD,
        "margin-inline-start": REVERT,
        "margin-inline-end": VIEW_MARGIN,
      },
      frame: {
        ...CHILD,
        "margin-inline-start": REVERT,
        "margin-inline-end": REVERT,
      },
    },
  },
  {
    name: "data-og-pad",
    type: "OutgridPad",
    value: {
      frame: {
        "padding-inline-start": "var(--og-frame-gap)",
        "padding-inline-end": "var(--og-frame-gap)",
      },
      "frame-start": {
        "padding-inline-start": "var(--og-frame-gap)",
        "padding-inline-end": REVERT,
      },
      "frame-end": {
        "padding-inline-start": REVERT,
        "padding-inline-end": "var(--og-frame-gap)",
      },
      none: {
        "padding-inline-start": REVERT,
        "padding-inline-end": REVERT,
      },
    },
  },
];
