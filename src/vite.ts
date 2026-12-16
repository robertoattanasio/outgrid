import type { Plugin } from "vite";

import { matchSource, writeOutgrid } from "./compiler/compile.js";
import type { OutgridConfig } from "./config.js";

export const outgrid = <Breakpoint extends string | number>(config: OutgridConfig<Breakpoint>): Plugin => {
  return {
    name: "outgrid",
    configResolved: (resolved) => {
      if (resolved.command === "build") {
        writeOutgrid(config, resolved.root);

        return;
      }

      try {
        writeOutgrid(config, resolved.root);
      } catch (error) {
        resolved.logger.error((error as Error).message);
      }
    },
    configureServer: (server) => {
      const write = () => {
        try {
          writeOutgrid(config, server.config.root);
        } catch (error) {
          server.config.logger.error((error as Error).message);
        }
      };

      const update = (file: string) => {
        if (matchSource(config, server.config.root, file)) write();
      };

      server.watcher.on("add", update);
      server.watcher.on("change", update);
      server.watcher.on("unlink", write);
    },
  };
};
