import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const tokens = await readFile("src/styles/tokens.css", "utf8");
const theme = await readFile("src/styles/tailwind-theme.css", "utf8");
const animations = await readFile("src/styles/animations.css", "utf8");
const baseline = await readFile("src/styles/baseline.css", "utf8");
await writeFile(
  "dist/tailwind.css",
  `@import "tw-animate-css";\n@source "./index.js";\n${tokens}\n${theme}\n${animations}\n@layer components {\n${baseline}}\n`
);
await mkdir("dist/themes", { recursive: true });
await copyFile("src/styles/themes/cobalto.css", "dist/themes/cobalto.css");
await copyFile("src/styles/themes/comal.css", "dist/themes/comal.css");
await copyFile("src/styles/themes/matrix.css", "dist/themes/matrix.css");
await copyFile("src/styles/themes/la-viuda.css", "dist/themes/la-viuda.css");
await copyFile("src/styles/themes/workbench.css", "dist/themes/workbench.css");
await copyFile("src/styles/themes/ledger.css", "dist/themes/ledger.css");
