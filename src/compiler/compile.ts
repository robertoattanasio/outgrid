import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import type { OutgridConfig } from "../config.js";
import { ATTRIBUTE, CHILD, FRAME_GAP, OUTPUT, SOURCE_ATTRIBUTE, SOURCE_PATTERN } from "./compile.constant.js";
import {
  fail,
  indent,
  media,
  query,
  readFile,
  readLength,
  readRecord,
  readValue,
  rootDeclaration,
  rule,
} from "./compile.helper.js";
import type { Setup, Usage } from "./compile.type.js";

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
  const breakpoint = Object.entries(readRecord(input.breakpoint, "breakpoint")).map(
    ([name, width]): [string, string] => {
      if (typeof width !== "string" || width === "") fail(`breakpoint.${name} must be a width, such as "768px"`);

      return [name, width as string];
    },
  );
  const name = breakpoint.map(([key]) => key);

  if (name.includes("base")) fail(`"base" is reserved: a breakpoint can't be named base`);
  if (name.some((key) => /[\s:"]/.test(key))) fail(`a breakpoint name can't contain spaces, colons or quotes`);
  if (!Array.isArray(input.source) || input.source.length === 0)
    fail(`source is required: the globs of the files to read`);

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

const compileConfig = (setup: Setup) => {
  const breakpoint = setup.breakpoint.map(([name, width]) => `    ${JSON.stringify(name)}: ${JSON.stringify(width)},`);
  const mediaLine = setup.breakpoint.map(
    ([name, width]) => `    ${JSON.stringify(name)}: ${JSON.stringify(query(width))},`,
  );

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
