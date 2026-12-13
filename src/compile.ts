import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import type { OutgridConfig } from "./config.js";

export const writeOutgrid = <Breakpoint extends string | number>(config: OutgridConfig<Breakpoint>, root: string) => {
  const setup = readConfig(config);
  const output = outputFile(setup, root);
  const compiled = compileOutgrid(config, scanSource(setup, root));

  return [
    writeChanged(output.css, compiled.css),
    writeChanged(output.type, compiled.type),
    writeChanged(output.config, compiled.config),
  ];
};

export const compileOutgrid = <Breakpoint extends string | number>(
  config: OutgridConfig<Breakpoint>,
  usage: Usage[] = [],
) => {
  const setup = readConfig(config);

  return { css: compileCss(setup, usage), type: compileType(setup), config: compileConfig(setup) };
};

export const matchSource = <Breakpoint extends string | number>(
  config: OutgridConfig<Breakpoint>,
  root: string,
  file: string,
) => {
  const setup = readConfig(config);

  return listSource(setup, root).includes(resolve(file));
};

type Setup = {
  breakpoint: [string, string][];
  property: [string, Record<string, string>][];
  source: string[];
  output: { css: string; type: string; config: string; name: string };
};

type Usage = {
  attribute: string;
  breakpoint: string;
  token: string;
  declaration: Declaration;
};

type Declaration = Record<string, string>;

const writeChanged = (file: string, content: string) => {
  if (existsSync(file) && readFileSync(file, "utf8") === content) return file;

  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);

  return file;
};

const readConfig = (config: unknown): Setup => {
  const input = readRecord(config, "config");
  const frame = readRecord(input.frame, "frame");
  const gutter = readRecord(input.gutter, "gutter");
  const breakpoint = Object.entries(readRecord(input.breakpoint, "breakpoint")).map(([name, width]): [string, string] => {
    if (typeof width !== "string" || width === "") fail(`breakpoint.${name} must be a width, such as "768px"`);

    return [name, width as string];
  });
  const name = breakpoint.map(([key]) => key);

  if (name.includes("base")) fail(`"base" is reserved: a breakpoint can't be named base`);
  if (name.some((key) => /[\s:"]/.test(key))) fail(`a breakpoint name can't contain spaces, colons or quotes`);
  if (!Array.isArray(input.source) || input.source.length === 0) fail(`source is required: the globs of the files to read`);

  return {
    breakpoint,
    property: [
      ["--og-columns", readValue(input.column, "column", name)],
      ["--og-max-width", readLength(readValue(frame.maxWidth, "frame.maxWidth", name))],
      ["--og-padding", readLength(readValue(frame.padding, "frame.padding", name))],
      ["--og-gutter-x", readLength(readValue(gutter.x, "gutter.x", name))],
      ["--og-gutter-y", readLength(readValue(gutter.y, "gutter.y", name))],
    ],
    source: input.source as string[],
    output: readOutput(input.output),
  };
};

const readOutput = (value: unknown) => {
  if (value === undefined) return OUTPUT;

  const record = readRecord(value, "output");
  const config = record.config === undefined ? {} : readRecord(record.config, "output.config");

  return {
    css: readFile(record.css, "output.css", OUTPUT.css),
    type: readFile(record.type, "output.type", OUTPUT.type),
    config: readFile(config.path, "output.config.path", OUTPUT.config),
    name: readName(config.name),
  };
};

const readName = (value: unknown) => {
  if (value === undefined) return OUTPUT.name;
  if (typeof value !== "string" || !/^[A-Za-z_$][\w$]*$/.test(value)) {
    fail(`output.config.name must be a JavaScript name, such as "OUTGRID"`);
  }

  return value as string;
};

const readFile = (value: unknown, key: string, fallback: string) => {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || value === "") fail(`${key} must be the path of a file, such as "src/gen/outgrid.css"`);

  return value as string;
};

const outputFile = (setup: Setup, root: string) => {
  return {
    css: resolve(root, setup.output.css),
    type: resolve(root, setup.output.type),
    config: resolve(root, setup.output.config),
  };
};

const listSource = (setup: Setup, root: string) => {
  const output = Object.values(outputFile(setup, root));

  return globSync(setup.source, { cwd: root })
    .map((file) => resolve(root, file))
    .filter((file) => !output.includes(file))
    .sort();
};

const scanSource = (setup: Setup, root: string) => {
  const name = setup.breakpoint.map(([key]) => key);
  const usage = new Map<string, Usage>();

  listSource(setup, root).forEach((file) => {
    const text = readFileSync(file, "utf8");

    Array.from(text.matchAll(SOURCE_PATTERN)).forEach((match) => {
      const attribute = match[1];

      match[3]
        .split(/\s+/)
        .filter((token) => token !== "" && !token.includes("${"))
        .forEach((token) => {
          const cut = token.indexOf(":");
          const breakpoint = cut === -1 ? "base" : token.slice(0, cut);
          const value = cut === -1 ? token : token.slice(cut + 1);

          if (breakpoint !== "base" && !name.includes(breakpoint)) return;

          const declaration = SOURCE_ATTRIBUTE[attribute](value);

          if (!declaration) return;

          usage.set(`${attribute} ${token}`, { attribute, breakpoint, token, declaration });
        });
    });
  });

  return Array.from(usage.values());
};

const readFree = (value: string) => {
  if (!/^[^;{}"'`]+$/.test(value)) return false;

  return value.split("").reduce((depth, char) => {
    if (depth < 0) return depth;
    if (char === "(") return depth + 1;
    if (char === ")") return depth - 1;

    return depth;
  }, 0) === 0;
};

const readLine = (value: string) => {
  const part = value.split("/");

  if (part.length > 2 || part.some((entry) => !/^(-?\d+|span-\d+|[a-z][a-z-]*)$/.test(entry))) return null;

  return part.map((entry) => entry.replace(/^span-/, "span ")).join(" / ");
};

const readRecord = (value: unknown, key: string) => {
  if (typeof value !== "object" || value === null) fail(`${key} is required`);

  return value as Record<string, unknown>;
};

const readValue = (value: unknown, key: string, breakpoint: string[]) => {
  if (typeof value === "string" || typeof value === "number") return { base: `${value}` };

  const record = readRecord(value, key);

  if (record.base === undefined) fail(`${key}.base is required: the value below the first breakpoint`);

  return Object.fromEntries(
    Object.entries(record).map(([name, entry]) => {
      if (name !== "base" && !breakpoint.includes(name)) fail(`${key}.${name} is not a breakpoint of the config`);
      if (typeof entry !== "string" && typeof entry !== "number") fail(`${key}.${name} must be a string or a number`);

      return [name, `${entry}`];
    }),
  );
};

const readLength = (value: Record<string, string>) => {
  return Object.fromEntries(Object.entries(value).map(([name, entry]) => [name, toLength(entry)]));
};

const toLength = (value: string) => {
  return /^[+-]?0*\.?0+$/.test(value) ? "0px" : value;
};

const fail = (message: string): never => {
  throw new Error(`outgrid: ${message}`);
};

const compileCss = (setup: Setup, usage: Usage[]) => {
  const block = [
    rule(":root", { ...rootDeclaration(setup, "base"), "--og-frame-gap": FRAME_GAP }),
    ...setup.breakpoint.map(([name, width]) => media(width, [rule(":root", rootDeclaration(setup, name))])),
    rule(`:where([data-og~="grid"]) > *`, CHILD),
    ...setup.breakpoint.map(([name, width]) => media(width, [rule(`:where([data-og~="${name}:grid"]) > *`, CHILD)])),
    ...ATTRIBUTE.flatMap((attribute) => [
      ...Object.entries(attribute.value).map(([value, declaration]) =>
        rule(`:where([${attribute.name}~="${value}"])`, declaration),
      ),
      ...setup.breakpoint.map(([name, width]) =>
        media(
          width,
          Object.entries(attribute.value).map(([value, declaration]) =>
            rule(`:where([${attribute.name}~="${name}:${value}"])`, declaration),
          ),
        ),
      ),
    ]),
    ...Object.keys(SOURCE_ATTRIBUTE).flatMap((attribute) => {
      const used = usage.filter((entry) => entry.attribute === attribute);

      return [
        ...used
          .filter((entry) => entry.breakpoint === "base")
          .map((entry) => rule(`:where([${attribute}~="${entry.token}"])`, entry.declaration)),
        ...setup.breakpoint.map(([name, width]) =>
          media(
            width,
            used
              .filter((entry) => entry.breakpoint === name)
              .map((entry) => rule(`:where([${attribute}~="${entry.token}"])`, entry.declaration)),
          ),
        ),
      ];
    }),
  ].filter((entry) => entry !== "");

  return `@layer outgrid {\n${indent(block.join("\n\n"))}\n}\n`;
};

const rootDeclaration = (setup: Setup, name: string) => {
  return Object.fromEntries(
    setup.property.filter(([, value]) => value[name] !== undefined).map(([property, value]) => [property, value[name]]),
  );
};

const rule = (selector: string, declaration: Declaration) => {
  const line = Object.entries(declaration).map(([property, value]) => `  ${property}: ${value};`);

  if (line.length === 0) return "";

  return `${selector} {\n${line.join("\n")}\n}`;
};

const media = (width: string, ruleList: string[]) => {
  const content = ruleList.filter((entry) => entry !== "");

  if (content.length === 0) return "";

  return `@media ${query(width)} {\n${indent(content.join("\n\n"))}\n}`;
};

const query = (width: string) => {
  return `(width >= ${width})`;
};

const indent = (text: string) => {
  return text
    .split("\n")
    .map((line) => (line === "" ? line : `  ${line}`))
    .join("\n");
};

const compileConfig = (setup: Setup) => {
  const breakpoint = setup.breakpoint.map(([name, width]) => `    ${JSON.stringify(name)}: ${JSON.stringify(width)},`);
  const mediaLine = setup.breakpoint.map(([name, width]) => `    ${JSON.stringify(name)}: ${JSON.stringify(query(width))},`);

  return [
    `export const ${setup.output.name} = {`,
    "  breakpoint: {",
    ...breakpoint,
    "  },",
    "  media: {",
    ...mediaLine,
    "  },",
    "};",
    "",
  ].join("\n");
};

const compileType = (setup: Setup) => {
  const typeBlock = ATTRIBUTE.map((attribute) => {
    const union = Object.keys(attribute.value)
      .map((value) => JSON.stringify(value))
      .join(" | ");
    const part = setup.breakpoint.map(([name]) => `\${"" | \` ${name}:\${${attribute.type}Value}\`}`).join("");

    return [
      `type ${attribute.type}Value = ${union};`,
      "",
      `type ${attribute.type} = Exclude<OutgridTrim<\`\${"" | ${attribute.type}Value}${part}\`>, "">;`,
    ].join("\n");
  });
  const attributeLine = ATTRIBUTE.map((attribute) => `    ${JSON.stringify(attribute.name)}?: ${attribute.type};`);

  return [
    `import "react";`,
    "",
    "type OutgridTrim<Value extends string> = Value extends ` ${infer Rest}` ? Rest : Value;",
    "",
    typeBlock.join("\n\n"),
    "",
    `declare module "react" {`,
    "  interface AriaAttributes {",
    ...attributeLine,
    "  }",
    "}",
    "",
  ].join("\n");
};

const SOURCE_PATTERN = /(data-og-(?:columns|col|row|gutter-x|gutter-y))["']?\s*[:=]\s*\{?\s*(["'`])([^"'`]*)\2/g;

const SOURCE_ATTRIBUTE: Record<string, (value: string) => Declaration | null> = {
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

const OUTPUT = { css: "outgrid.css", type: "outgrid.d.ts", config: "outgrid.ts", name: "OUTGRID" };

const REVERT = "revert-layer";

const FRAME_GAP = "max(var(--og-padding), calc((100vw - var(--og-max-width)) / 2))";

const VIEW_MARGIN = "calc(var(--og-frame-gap) * -1)";

const CHILD: Declaration = {
  "grid-column-start": "frame-start",
  "grid-column-end": "frame-end",
};

const ATTRIBUTE: { name: string; type: string; value: Record<string, Declaration> }[] = [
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
