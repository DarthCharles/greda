import { resolve } from "node:path";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

const tailwindImport = '@import "tailwindcss" source(none);';

export async function buildTailwindCss() {
  const compiler = await compile(tailwindImport, { base: process.cwd(), onDependency() {} });
  return compiler.build([]);
}

export async function buildConsumerCss({
  candidates = [],
  theme,
}: {
  candidates?: string[];
  theme?: "cobalto" | "comal" | "matrix" | "la-viuda" | "workbench" | "ledger";
} = {}) {
  const base = process.cwd();
  const compiler = await compile(
    `${tailwindImport}
@import "${resolve(base, "dist/tailwind.css")}";
${theme ? `@import "${resolve(base, "dist/themes", `${theme}.css`)}";` : ""}`,
    { base, onDependency() {} }
  );
  const scanner = new Scanner({ sources: compiler.sources });
  return compiler.build([...scanner.scan(), ...candidates]);
}
