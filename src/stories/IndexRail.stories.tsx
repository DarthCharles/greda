import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { IndexRail, IndexRailItem, Item, ItemGroup, ItemGroupHeader, ItemTitle } from "../index";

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
          "Use IndexRail beside a long grouped list to jump to its sections. Give the rail an accessible name and point each IndexRailItem to its group. Tab to a link and press Enter, or drag along the rail. The rail supplements headings and search. Screen-reader users can move through the list by headings, so use real headings such as ItemGroupHeader.",
      },
    },
  },
} satisfies Meta<typeof IndexRail>;

export default meta;
type Story = StoryObj<typeof meta>;

const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const groups: Record<string, string[]> = {
  A: ["Agate", "Amber", "Amethyst"],
  C: ["Calcite", "Carnelian", "Citrine"],
  E: ["Emerald"],
  F: ["Fluorite"],
  G: ["Garnet"],
  H: ["Hematite"],
  J: ["Jade", "Jasper"],
  L: ["Labradorite", "Lapis lazuli"],
  M: ["Malachite", "Moonstone"],
  O: ["Obsidian", "Opal"],
  P: ["Peridot", "Pyrite"],
  Q: ["Quartz"],
  R: ["Ruby"],
  S: ["Sapphire", "Selenite"],
  T: ["Topaz", "Tourmaline"],
  Z: ["Zircon"],
};
const groupLetters = Object.keys(groups);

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

  useEffect(() => {
    const list = listRef.current;
    if (!followsScroll || !list) return;

    const updateActive = () => {
      if (list.scrollTop + list.clientHeight >= list.scrollHeight - 1) {
        setActive(groupLetters[groupLetters.length - 1]);
        return;
      }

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
    <div className="catalog-row" style={{ alignItems: "stretch", flexWrap: "nowrap", height: "38rem" }}>
      <IndexRail {...railProps}>
        {letters.map((letter) => (
          <IndexRailItem
            key={letter}
            href={`#${prefix}-${letter.toLowerCase()}`}
            disabled={!groups[letter]}
            active={active === letter}
            onClick={() => setActive(letter)}
          >
            {letter}
          </IndexRailItem>
        ))}
      </IndexRail>
      <div
        ref={listRef}
        role="region"
        aria-label="Stone groups"
        tabIndex={0}
        style={{ flex: 1, overflowY: "auto" }}
      >
        {groupLetters.map((letter) => (
          <ItemGroup key={letter} id={`${prefix}-${letter.toLowerCase()}`} style={{ minHeight: "9rem" }}>
            <ItemGroupHeader title={letter} level={2} />
            {groups[letter].map((stone) => (
              <Item key={stone} size="sm">
                <ItemTitle>{stone}</ItemTitle>
              </Item>
            ))}
          </ItemGroup>
        ))}
      </div>
    </div>
  );
}

export const Default: Story = {
  render: (args) => <AlphabeticalExample railProps={args} />,
};

const chapters = [
  { mark: "I", id: "rail-setup", title: "Preparing the workspace" },
  { mark: "II", id: "rail-mixing", title: "Mixing a sample" },
  { mark: "III", id: "rail-review", title: "Reviewing the results" },
];

export const LongLabels: Story = {
  args: { "aria-label": "Jump to chapter" },
  parameters: {
    docs: { description: { story: "The rail displays chapter numerals. Set label on each link so its accessible name gives the full chapter title." } },
  },
  render: (args) => (
    <div className="catalog-row" style={{ alignItems: "stretch" }}>
      <IndexRail {...args}>
        {chapters.map(({ mark, id, title }) => (
          <IndexRailItem key={id} href={`#${id}`} label={title}>{mark}</IndexRailItem>
        ))}
      </IndexRail>
      <div>
        {chapters.map(({ id, title }) => (
          <ItemGroup key={id} id={id}>
            <ItemGroupHeader title={title} level={2} />
          </ItemGroup>
        ))}
      </div>
    </div>
  ),
};

export const ActiveFollowsScroll: Story = {
  parameters: {
    docs: { description: { story: "Scroll the list to move the active mark. The example tracks the visible group and sets active on its rail item." } },
  },
  render: (args) => <AlphabeticalExample railProps={args} followsScroll />,
};
