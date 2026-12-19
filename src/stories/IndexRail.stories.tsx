import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { IndexRail, IndexRailItem, Item, ItemGroup, ItemGroupHeader, ItemSeparator, ItemTitle } from "../index";

const meta = {
  title: "Components/Index Rail",
  component: IndexRail,
  tags: ["autodocs"],
  args: { "aria-label": "Jump to letter" },
  argTypes: {
    "aria-label": { description: "Accessible name for the navigation landmark." },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Use IndexRail beside a grouped list to jump to its sections. Give each group a real heading and place the rail after the list in the DOM so the keyboard reaches the list first. When the rail overlays a scrolling list, inset it from the edge so it stays clear of the scrollbar, and reserve space for it with padding on the list. Name the rail and point each IndexRailItem to its group. Tab to a link and press Enter, or drag along the rail.",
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

function AlphabeticalExample({
  railProps,
  followsScroll = false,
}: {
  railProps: React.ComponentPropsWithoutRef<typeof IndexRail>;
  followsScroll?: boolean;
}) {
  const prefix = followsScroll ? "scroll-group" : "group";
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("A");
  const [activations, setActivations] = useState<Record<string, number>>({});

  useEffect(() => {
    const list = listRef.current;
    if (!followsScroll || !list) return;

    const updateActive = () => {
      const top = list.getBoundingClientRect().top;
      const visibleGroup = Array.from(list.children).find((group) =>
        group.getBoundingClientRect().bottom > top + 1
      );
      if (visibleGroup) setActive(visibleGroup.id.slice(prefix.length + 1).toUpperCase());
    };

    list.addEventListener("scroll", updateActive, { passive: true });
    return () => list.removeEventListener("scroll", updateActive);
  }, [followsScroll, prefix]);

  return (
    <div style={{ position: "relative", maxWidth: "36rem" }}>
      <div
        ref={listRef}
        role="region"
          aria-label="Grouped entries"
        tabIndex={0}
        style={{ height: "min(100dvh - 2 * var(--space-md), 36rem)", overflowY: "auto", paddingRight: "var(--space-2xl)" }}
      >
        {groupLetters.map((letter, index) => {
          const id = `${prefix}-${letter.toLowerCase()}`;

          return (
            <ItemGroup
              key={letter}
              id={id}
              style={{
                paddingBottom: "var(--space-xs)",
                minHeight: index === groupLetters.length - 1 ? "100%" : undefined,
              }}
            >
              <ItemGroupHeader sticky title={letter} level={2} className="bg-muted py-2xs" />
              {ingredients[letter].map((name, entryIndex) => {
                const entryId = `${id}-${entryIndex + 1}`;

                return (
                  <div key={entryId}>
                    {entryIndex > 0 && <ItemSeparator className="bg-muted" />}
                    <Item asChild size="sm" className="no-underline">
                      <a id={entryId} href={`#${entryId}`} style={{ scrollMarginTop: "var(--space-xl)" }}>
                        <ItemTitle>{name}</ItemTitle>
                      </a>
                    </Item>
                  </div>
                );
              })}
            </ItemGroup>
          );
        })}
      </div>
      <IndexRail {...railProps} style={{ position: "absolute", insetBlock: 0, right: "var(--space-md)", height: "fit-content", marginBlock: "auto" }}>
        {letters.map((letter) => {
          const id = `${prefix}-${letter.toLowerCase()}`;

          return (
            <IndexRailItem
              key={letter}
              href={`#${id}`}
              disabled={!groupLetters.includes(letter)}
              active={active === letter}
              data-activation-count={activations[letter] ?? 0}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(id)?.scrollIntoView();
                setActive(letter);
                setActivations((counts) => ({ ...counts, [letter]: (counts[letter] ?? 0) + 1 }));
              }}
            >
              {letter}
            </IndexRailItem>
          );
        })}
      </IndexRail>
    </div>
  );
}

export const Default: Story = {
  render: (args) => <AlphabeticalExample railProps={args} />,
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

export const ActiveFollowsScroll: Story = {
  parameters: {
    docs: { description: { story: "Scroll the list to move the active mark. Both grouped examples call event.preventDefault() and document.getElementById(id)?.scrollIntoView() in the rail link's onClick so scrubbing leaves the URL and history intact. The group headers use sticky. Set scroll-margin-top on the rows so a focused row is not hidden behind its header." } },
  },
  render: (args) => <AlphabeticalExample railProps={args} followsScroll />,
};
