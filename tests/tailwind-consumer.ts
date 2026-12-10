import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

// The bare package name still resolves to the legacy Tailwind 3 CLI.
const tailwindCss = fileURLToPath(import.meta.resolve("tailwindcss-v4/index.css"));
const tailwindImport = `@import "${tailwindCss}" source(none);`;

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
