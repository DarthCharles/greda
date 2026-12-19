import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { IndexRail, IndexRailItem, Item, ItemGroup, ItemGroupHeader, ItemSeparator, ItemTitle } from "../index";

const meta = {
  title: "Components/Index Rail",
  component: IndexRail,
  args: { "aria-label": "Jump to letter" },
  argTypes: {
    "aria-label": { description: "Accessible name for the navigation landmark." },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          `Use IndexRail beside a grouped list to jump to its sections. Point each IndexRailItem to the id of its group, and place the rail after the list in the DOM so the keyboard reaches the list first. Tap a mark or drag along the rail to jump without changing the URL. The rail marks the section in view as the reader scrolls, in the page or in a scrolling list.

Give the rail an accessible name and each group a real heading. Tab to a mark and press Enter to follow its link; the next Tab continues from that section. Beside a list that scrolls with the page, add the sticky and top-0 classes to keep the rail in view.`,
      },
    },
  },
} satisfies Meta<typeof IndexRail>;

export default meta;
type Story = StoryObj<typeof meta>;

const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const ingredients: Record<string, string[]> = {
  A: ["Almonds", "Apples", "Artichokes", "Avocado"],
  C: ["Cabbage", "Cardamom", "Carrots", "Chickpeas", "Cilantro", "Cinnamon"],
  D: ["Dates", "Dill"],
  E: ["Eggplant", "Eggs", "Endive"],
  F: ["Fennel", "Feta", "Figs", "Flour"],
  G: ["Garlic", "Ginger", "Grapefruit", "Green beans"],
  H: ["Hazelnuts", "Honey"],
  J: ["Jalapeños", "Jicama"],
  K: ["Kale", "Kidney beans", "Kiwi"],
  L: ["Leeks", "Lemons", "Lentils", "Limes"],
  M: ["Mangoes", "Maple syrup", "Mint", "Mushrooms", "Mustard"],
  N: ["Noodles", "Nutmeg"],
  O: ["Oats", "Olive oil", "Onions", "Oranges", "Oregano"],
  P: ["Paprika", "Parsley", "Peaches", "Pears", "Peas", "Potatoes", "Pumpkin"],
  Q: ["Quinoa"],
  R: ["Radishes", "Raspberries", "Rice", "Rosemary"],
  S: ["Saffron", "Sage", "Sesame seeds", "Shallots", "Spinach", "Strawberries"],
  T: ["Tahini", "Thyme", "Tofu", "Tomatoes", "Turmeric"],
  V: ["Vanilla", "Vinegar"],
  W: ["Walnuts", "Watermelon"],
  Y: ["Yeast", "Yogurt"],
  Z: ["Zucchini"],
};
const groupLetters = Object.keys(ingredients);

function IngredientList({ prefix }: { prefix: string }) {
  return (
    <div
      role="region"
      aria-label="Grouped entries"
      tabIndex={0}
      className="min-w-0 flex-1 overflow-y-auto"
      style={{ height: "min(100dvh - 2 * var(--space-md), 36rem)" }}
    >
      {groupLetters.map((letter) => (
        <ItemGroup key={letter} id={`${prefix}-${letter}`} className="pb-xs">
          <ItemGroupHeader sticky title={letter} level={2} className="bg-muted py-2xs" />
          {ingredients[letter].map((name, index) => {
            const id = `${prefix}-${letter}-${index + 1}`;

            return (
              <div key={id}>
                {index > 0 && <ItemSeparator className="bg-muted" />}
                <Item asChild size="sm" className="no-underline">
                  <a id={id} href={`#${id}`} style={{ scrollMarginTop: "var(--space-xl)" }}>
                    <ItemTitle>{name}</ItemTitle>
                  </a>
                </Item>
              </div>
            );
          })}
        </ItemGroup>
      ))}
    </div>
  );
}

export const Default: Story = {
  render: (args) => (
    <div className="flex gap-xs" style={{ maxWidth: "36rem" }}>
      <IngredientList prefix="index-rail" />
      <IndexRail {...args} className="self-center">
        {letters.map((letter) => (
          <IndexRailItem key={letter} href={`#index-rail-${letter}`} disabled={!groupLetters.includes(letter)}>
            {letter}
          </IndexRailItem>
        ))}
      </IndexRail>
    </div>
  ),
};

export const Controlled: Story = {
  parameters: {
    docs: { description: { story: "Set active on every item to choose the mark yourself; the rail then stops tracking the scroll position. Call event.preventDefault() in onClick to replace the jump. This example moves the mark only when you use the rail." } },
  },
  render: function ControlledExample(args) {
    const [active, setActive] = useState("A");

    return (
      <div className="flex gap-xs" style={{ maxWidth: "36rem" }}>
        <IngredientList prefix="index-rail-controlled" />
        <IndexRail {...args} className="self-center">
          {letters.map((letter) => (
            <IndexRailItem
              key={letter}
              href={`#index-rail-controlled-${letter}`}
              disabled={!groupLetters.includes(letter)}
              active={active === letter}
              onClick={() => setActive(letter)}
            >
              {letter}
            </IndexRailItem>
          ))}
        </IndexRail>
      </div>
    );
  },
};

const chapters = [
  { mark: "I", id: "rail-overview", title: "Overview and introduction" },
  { mark: "II", id: "rail-details", title: "Details and examples" },
  { mark: "III", id: "rail-summary", title: "Summary and references" },
];

export const LongLabels: Story = {
  args: { "aria-label": "Jump to chapter" },
  parameters: {
    docs: { description: { story: "The rail displays chapter numerals. Set label on each link so its accessible name gives the full chapter title." } },
  },
  render: (args) => (
    <div className="catalog-row" style={{ alignItems: "flex-start" }}>
      <div>
        {chapters.map(({ id, title }) => (
          <ItemGroup key={id} id={id}>
            <ItemGroupHeader title={title} level={2} />
          </ItemGroup>
        ))}
      </div>
      <IndexRail {...args}>
        {chapters.map(({ mark, id, title }) => (
          <IndexRailItem key={id} href={`#${id}`} label={title}>{mark}</IndexRailItem>
        ))}
      </IndexRail>
    </div>
  ),
};
