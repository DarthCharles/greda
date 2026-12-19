import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const standardOrder = [
  "Default", "Variants", "Sizes", "Horizontal", "Vertical",
  "Disabled", "Invalid", "Loading", "Controlled",
];

// Standard stories each component supports besides Default. See AGENTS.md for
// when each one is required.
const requiredStories = {
  badge: ["Variants"],
  button: ["Variants", "Sizes", "Disabled", "Loading"],
  card: [],
  checkbox: ["Disabled", "Invalid", "Controlled"],
  collapsible: ["Disabled", "Controlled"],
  combobox: ["Disabled", "Invalid", "Loading", "Controlled"],
  "date-strip": ["Controlled"],
  dialog: ["Controlled"],
  drawer: ["Controlled"],
  "dropdown-menu": ["Controlled"],
  "index-rail": ["Controlled"],
  input: ["Disabled", "Invalid"],
  item: ["Variants", "Sizes"],
  label: [],
  popover: ["Controlled"],
  "radio-group": ["Horizontal", "Disabled", "Invalid", "Controlled"],
  select: ["Disabled", "Invalid", "Controlled"],
  separator: ["Vertical"],
  skeleton: [],
  tabs: ["Vertical", "Controlled"],
  textarea: ["Disabled", "Invalid"],
  toast: ["Variants"],
  toggle: ["Variants", "Sizes", "Disabled", "Controlled"],
  "toggle-group": ["Variants", "Sizes", "Disabled", "Controlled"],
  tooltip: ["Controlled"],
};

const components = (await readdir("src/components/ui")).filter((name) =>
  name.endsWith(".tsx")
);
const stories = await readdir("src/stories");
for (const file of components) {
  const name = file.replace(".tsx", "");
  const story = stories.find(
    (entry) => entry.toLowerCase() === `${name.replaceAll("-", "")}.stories.tsx`
  );
  assert(story, `${name} needs its own Storybook file`);
  assert(
    requiredStories[name],
    `List the standard stories for ${name} in scripts/validate-stories.mjs`
  );
  const content = await readFile(`src/stories/${story}`, "utf8");
  // A `name` on the story takes the place of its export name.
  const names = [
    ...content.matchAll(/^export const (\w+)(?:: Story = \{\n {2}name: "([^"]+)")?/gm),
  ].map(([, exportName, displayName]) => displayName ?? exportName);
  for (const required of ["Default", ...requiredStories[name]]) {
    assert(names.includes(required), `${story} needs a ${required} story`);
  }
  const standard = names.filter((entry) => standardOrder.includes(entry));
  assert.deepEqual(
    names.slice(0, standard.length),
    standardOrder.filter((entry) => standard.includes(entry)),
    `${story} needs its standard stories first, in the order listed in AGENTS.md`
  );
}
console.log(
  `Verified the standard stories for all ${components.length} components.`
);
