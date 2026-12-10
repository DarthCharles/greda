import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const componentNames = [
  "button",
  "input",
  "textarea",
  "label",
  "select",
  "dialog",
  "drawer",
  "card",
  "badge",
  "checkbox",
  "radio-group",
  "collapsible",
  "tabs",
  "toast",
  "tooltip",
  "popover",
  "skeleton",
  "dropdown-menu",
  "toggle",
  "toggle-group",
  "separator",
  "item",
];
const args = process.argv.slice(2);
const styleIndex = args.indexOf("--style");
let style = "new-york";
if (styleIndex !== -1) {
  const [, requestedStyle] = args.splice(styleIndex, 2);
  if (requestedStyle !== "new-york-v4") {
    throw new Error("Expected --style new-york-v4");
  }
  style = requestedStyle;
}
const requestedNames = args;
for (const name of requestedNames) {
  if (!componentNames.includes(name)) throw new Error(`Unknown component: ${name}`);
}
const names = requestedNames.length ? [...new Set(requestedNames)] : componentNames;
const upstreamDir = "upstream/shadcn-ui";
const snapshotDir = style === "new-york" ? upstreamDir : `${upstreamDir}/${style}`;
const manifestPath = `${snapshotDir}/manifest.json`;
const previousManifest = requestedNames.length
  ? await readFile(manifestPath, "utf8").then(JSON.parse, (error) => {
      if (style === "new-york-v4" && error.code === "ENOENT") return null;
      throw error;
    })
  : null;
const retrieved = new Date().toISOString();
await mkdir(snapshotDir, { recursive: true });
const records = await Promise.all(
  names.map(async (name) => {
    const url = `https://ui.shadcn.com/r/styles/${style}/${name}.json`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    const item = await response.json();
    await writeFile(
      `${snapshotDir}/${name}.json`,
      JSON.stringify(item, null, 2) + "\n"
    );
    return {
      name,
      url,
      sha256: createHash("sha256").update(JSON.stringify(item)).digest("hex"),
      dependencies: item.dependencies ?? [],
      ...(previousManifest && { retrieved }),
    };
  })
);
if (style === "new-york" && !previousManifest) {
  const license = await fetch(
    "https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md"
  );
  if (!license.ok) throw new Error(`License: ${license.status}`);
  await writeFile(`${upstreamDir}/LICENSE.md`, await license.text());
}
const components = previousManifest
  ? [
      ...previousManifest.components.map((record) =>
        records.find(({ name }) => name === record.name) ?? record
      ),
      ...records.filter(({ name }) =>
        !previousManifest.components.some((record) => record.name === name)
      ),
    ]
  : records;
await writeFile(
  manifestPath,
  JSON.stringify(
    {
      style,
      retrieved: previousManifest?.retrieved ?? retrieved,
      components,
    },
    null,
    2
  ) + "\n"
);
console.log(
  JSON.stringify(
    records.map(({ name, dependencies }) => ({ name, dependencies })),
    null,
    2
  )
);
