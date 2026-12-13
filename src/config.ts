export const defineOutgrid = <Breakpoint extends string | number>(config: OutgridConfig<Breakpoint>) => {
  return config;
};

export type OutgridValue<Breakpoint extends string | number, Value> =
  | Value
  | ({ base: Value } & { [Name in Breakpoint]?: Value });

export type OutgridConfig<Breakpoint extends string | number = string> = {
  breakpoint: Record<Breakpoint, string>;
  frame: {
    maxWidth: OutgridValue<NoInfer<Breakpoint>, string>;
    padding: OutgridValue<NoInfer<Breakpoint>, string>;
  };
  column: OutgridValue<NoInfer<Breakpoint>, number>;
  gutter: {
    x: OutgridValue<NoInfer<Breakpoint>, string>;
    y: OutgridValue<NoInfer<Breakpoint>, string>;
  };
  source: string[];
  output?: {
    css?: string;
    type?: string;
    config?: {
      path?: string;
      name?: string;
    };
  };
};
