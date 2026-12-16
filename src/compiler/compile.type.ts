export type Setup = {
  breakpoint: [string, string][];
  property: [string, Record<string, string>][];
  source: string[];
  output: { css: string; type: string; config: string; name: string };
};

export type Usage = {
  attribute: string;
  breakpoint: string;
  token: string;
  declaration: Declaration;
};

export type Declaration = Record<string, string>;
