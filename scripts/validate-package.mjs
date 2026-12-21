import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { build } from "vite";
import { colors as semanticColors, colorRoles } from "../src/styles/tailwind-theme.ts";
import { createTailwindTheme } from "./tailwind-theme.mjs";

const pkg = JSON.parse(await readFile("package.json", "utf8"));

// Radix layers (dismissable layer, focus scope, portal) keep module-level stacks.
// Two copies of one internal package cannot see each other's layers, so a menu
// inside a dialog would let Escape close both. Keep every Radix package on one
// version, and keep each direct dependency's floor at that version so consumer
// lockfiles cannot settle on an older, mixed set.
const lock = JSON.parse(await readFile("package-lock.json", "utf8"));
const radixVersions = new Map();
for (const [path, { version }] of Object.entries(lock.packages)) {
  const name = path.match(/(?:^|\/)node_modules\/(@radix-ui\/[^/]+)$/)?.[1];
  if (name) radixVersions.set(name, new Set(radixVersions.get(name)).add(version));
}
for (const [name, versions] of radixVersions) {
  assert.equal(versions.size, 1, `Duplicate ${name} versions: ${[...versions].join(", ")}`);
}
for (const [name, range] of Object.entries(pkg.dependencies)) {
  if (!name.startsWith("@radix-ui/")) continue;
  const [locked] = radixVersions.get(name);
  assert.equal(range, `^${locked}`, `${name} range ${range} should be ^${locked}`);
}
const packed = JSON.parse(
  execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    encoding: "utf8",
  })
)[0];
const paths = new Set(packed.files.map(({ path }) => path));
for (const value of Object.values(pkg.exports)) {
  for (const target of typeof value === "string"
    ? [value]
    : Object.values(value)) {
    await access(target);
    assert(
      paths.has(target.replace(/^\.\//, "")),
      `Missing packed export: ${target}`
    );
  }
}
const entry = await readFile("dist/tailwind.css", "utf8");
assert(entry.startsWith('@import "tw-animate-css";'), "Missing leading animation import");
assert(entry.includes('@source "./index.js";'), "Missing package component source");
assert.doesNotMatch(entry, /@(?:tailwind|config)\b/, "Unexpected legacy Tailwind directive");
const numericSpacingToken = /--(?:space|spacing)-\d+(?:(?:\\?\.|-)\d+)?(?![\w.-])/;
assert.doesNotMatch(entry, numericSpacingToken, "Removed numeric spacing token in tailwind.css");

const colors = new Set(Object.keys(semanticColors));
assert(colors.has("primary"), "Missing semantic color tokens");
for (const name of colors) {
  assert(entry.includes(`--${name}:`), `Missing semantic token: ${name}`);
}
for (const [category, names] of Object.entries(colorRoles)) {
  for (const name of names) {
    assert(entry.includes(`--${category}-${name}:`), `Missing role: ${category}-${name}`);
  }
}

const exportedEntry = fileURLToPath(import.meta.resolve("@darthcharles/greda/tailwind.css"));
const compiler = await compile(
  `@import "tailwindcss" source(none);\n@import "${exportedEntry}";`,
  { base: process.cwd(), onDependency() {} }
);
const scanner = new Scanner({ sources: compiler.sources });
const css = compiler.build(scanner.scan());
assert(
  css.includes(String.raw`.data-\[state\=on\]\:bg-primary[data-state="on"]`),
  "Exported Tailwind entry did not generate data-[state=on]:bg-primary"
);

const jsFiles = (await readdir("dist", { recursive: true })).filter((path) => path.endsWith(".js"));
assert.deepEqual(jsFiles.sort(), ["icons.js", "index.js", "utils.js"]);
assert.equal(
  await readFile("src/styles/tailwind-theme.css", "utf8"),
  createTailwindTheme({ generated: true }),
  "Run npm run generate:theme to update the generated stylesheet"
);
const api = await import("../dist/index.js");
const icons = await import("@darthcharles/greda/icons");
const lucide = await import("lucide-react");
for (const name of Object.keys(lucide)) {
  // Node adds a default for Lucide's CommonJS build; export * exposes named exports.
  if (name === "default") continue;
  assert.equal(icons[name], lucide[name], `Changed Lucide export: ${name}`);
}
// Bundle through the public subpath to catch regressions in consumer tree shaking.
const iconBundle = await build({
  configFile: false,
  logLevel: "silent",
  plugins: [{
    name: "icon-consumer",
    resolveId: (id) => id === "virtual:icon-consumer" ? id : undefined,
    load: (id) => id === "virtual:icon-consumer"
      ? 'export { Plus } from "@darthcharles/greda/icons";'
      : undefined,
  }],
  build: {
    write: false,
    rollupOptions: {
      input: "virtual:icon-consumer",
      preserveEntrySignatures: "strict",
      external: ["react"],
      output: { format: "es" },
    },
  },
});
assert(!Array.isArray(iconBundle) && "output" in iconBundle);
const iconChunk = iconBundle.output.find((output) => output.type === "chunk");
assert(iconChunk, "Missing consumer icon bundle");
const includedModules = Object.entries(iconChunk.modules)
  .filter(([, module]) => module.renderedLength > 0)
  .map(([id]) => id);
assert(includedModules.some((id) => id.endsWith("/icons/plus.js")));
assert(!includedModules.some((id) => id.endsWith("/icons/search.js")), "Unused icon bundled");
assert(!includedModules.some((id) => id.endsWith("/dist/index.js")), "Component entry bundled with icons");
for (const name of [
  "Button",
  "Input",
  "Textarea",
  "Label",
  "Select",
  "Combobox",
  "ComboboxInput",
  "ComboboxContent",
  "Dialog",
  "Drawer",
  "DrawerPortal",
  "DrawerOverlay",
  "DrawerTrigger",
  "DrawerContent",
  "DrawerClose",
  "DrawerHandle",
  "DrawerHeader",
  "DrawerFooter",
  "DrawerTitle",
  "DrawerDescription",
  "Card",
  "Badge",
  "Checkbox",
  "RadioGroup",
  "RadioGroupItem",
  "Collapsible",
  "CollapsibleTrigger",
  "CollapsibleContent",
  "Tabs",
  "Toast",
  "Tooltip",
  "Popover",
  "PopoverTrigger",
  "PopoverContent",
  "PopoverClose",
  "PopoverAnchor",
  "cn",
]) {
  assert(name in api, `Missing public export: ${name}`);
}
assert(
  ![...paths].some((path) =>
    /^(src|node_modules|storybook-static)\//.test(path)
  )
);
console.log(`Validated exports and ${paths.size} packed files.`);
