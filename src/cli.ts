#!/usr/bin/env node
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { writeOutgrid } from "./compiler/compile.js";

const run = async () => {
  const root = process.cwd();
  const candidate = process.argv[2] ? [process.argv[2]] : CONFIG_FILE;
  const file = candidate.map((name) => resolve(root, name)).find((path) => existsSync(path));

  if (!file) throw new Error(`outgrid: no config found, expected ${candidate.join(" or ")}`);

  const loaded = await import(pathToFileURL(file).href);
  const written = writeOutgrid(loaded.default ?? Object.values(loaded)[0], root);

  console.log(`outgrid: ${written.join(", ")}`);
};

const CONFIG_FILE = ["outgrid.config.ts", "outgrid.config.mjs", "outgrid.config.js"];

run().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
