import type { Declaration, Setup } from "./compile.type.js";

export const readFile = (value: unknown, key: string, fallback: string) => {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || value === "")
    fail(`${key} must be the path of a file, such as "src/gen/outgrid.css"`);

  return value as string;
};

export const readFree = (value: string) => {
  if (!/^[^;{}"'`]+$/.test(value)) return false;

  return (
    value.split("").reduce((depth, char) => {
      if (depth < 0) return depth;
      if (char === "(") return depth + 1;
      if (char === ")") return depth - 1;

      return depth;
    }, 0) === 0
  );
};

export const readLine = (value: string) => {
  const part = value.split("/");

  if (part.length > 2 || part.some((entry) => !/^(-?\d+|span-\d+|[a-z][a-z-]*)$/.test(entry))) return null;

  return part.map((entry) => entry.replace(/^span-/, "span ")).join(" / ");
};

export const readRecord = (value: unknown, key: string) => {
  if (typeof value !== "object" || value === null) fail(`${key} is required`);

  return value as Record<string, unknown>;
};

export const readValue = (value: unknown, key: string, breakpoint: string[]) => {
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

export const readLength = (value: Record<string, string>) => {
  return Object.fromEntries(Object.entries(value).map(([name, entry]) => [name, toLength(entry)]));
};

export const toLength = (value: string) => {
  return /^[+-]?0*\.?0+$/.test(value) ? "0px" : value;
};

export const fail = (message: string): never => {
  throw new Error(`outgrid: ${message}`);
};

export const rootDeclaration = (setup: Setup, name: string) => {
  return Object.fromEntries(
    setup.property.filter(([, value]) => value[name] !== undefined).map(([property, value]) => [property, value[name]]),
  );
};

export const rule = (selector: string, declaration: Declaration) => {
  const line = Object.entries(declaration).map(([property, value]) => `  ${property}: ${value};`);

  if (line.length === 0) return "";

  return `${selector} {\n${line.join("\n")}\n}`;
};

export const media = (width: string, ruleList: string[]) => {
  const content = ruleList.filter((entry) => entry !== "");

  if (content.length === 0) return "";

  return `@media ${query(width)} {\n${indent(content.join("\n\n"))}\n}`;
};

export const query = (width: string) => {
  return `(width >= ${width})`;
};

export const indent = (text: string) => {
  return text
    .split("\n")
    .map((line) => (line === "" ? line : `  ${line}`))
    .join("\n");
};
