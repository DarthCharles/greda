import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compile as compilePackage } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { compile } from "tailwindcss-v4";

// Resolve the real public CSS exports as a consumer's Tailwind build would.
export async function buildConsumerCss(
  candidates: string[],
  components = false,
  theme?: "cobalto" | "comal" | "matrix" | "la-viuda" | "workbench" | "ledger"
) {
  const compiler = await compile(
    `@import "tailwindcss";
${components ? '@import "@darthcharles/greda/styles.css" layer(components);' : ""}
@import "@darthcharles/greda/tokens.css";
${theme ? `@import "@darthcharles/greda/themes/${theme}.css";` : ""}`,
    {
      base: process.cwd(),
      loadStylesheet: async (id, base) => {
        const path =
          id === "tailwindcss"
            ? fileURLToPath(import.meta.resolve("tailwindcss-v4/index.css"))
            : id.startsWith("@darthcharles/greda/")
            ? fileURLToPath(import.meta.resolve(id))
            : resolve(base, id);
        return {
          path,
          base: dirname(path),
          content: await readFile(path, "utf8"),
        };
      },
    }
  );
  return compiler.build(candidates);
}

export async function buildPackageConsumerCss({
  candidates = [],
  theme,
}: {
  candidates?: string[];
  theme?: Parameters<typeof buildConsumerCss>[2];
} = {}) {
  const base = process.cwd();
  // In P1 the bare package name still resolves to the legacy Tailwind 3 CLI.
  const tailwindCss = fileURLToPath(import.meta.resolve("tailwindcss-v4/index.css"));
  const compiler = await compilePackage(
    `@import "${tailwindCss}" source(none);
@import "${resolve(base, "dist/tailwind.css")}";
${theme ? `@import "${resolve(base, "dist/themes", `${theme}.css`)}";` : ""}`,
    { base, onDependency() {} }
  );
  const scanner = new Scanner({ sources: compiler.sources });
  return compiler.build([...scanner.scan(), ...candidates]);
}
