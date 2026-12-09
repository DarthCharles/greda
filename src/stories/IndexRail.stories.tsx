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
          "Use IndexRail beside a grouped list to jump to its sections. Give each group a real heading and place the rail after the list in the DOM so the keyboard reaches the list first. Name the rail and point each IndexRailItem to its group. Tab to a link and press Enter, or drag along the rail.",
      },
    },
  },
} satisfies Meta<typeof IndexRail>;

export default meta;
type Story = StoryObj<typeof meta>;

const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const groupLetters = ["A", "C", "D", "E", "F"];
const entryNumbers = [1, 2, 3];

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
        style={{ height: "min(100dvh - 2 * var(--space-md), 36rem)", overflowY: "auto", paddingRight: "var(--space-xl)" }}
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
              <ItemGroupHeader title={letter} level={2} className="px-0 pt-0 text-action" />
              {entryNumbers.map((number) => {
                const entryId = `${id}-${number}`;

                return (
                  <div key={entryId}>
                    <ItemSeparator />
                    <Item asChild size="sm" className="px-0 no-underline">
                      <a id={entryId} href={`#${entryId}`}>
                        <ItemTitle>Entry {letter}{number}</ItemTitle>
                      </a>
                    </Item>
                  </div>
                );
              })}
            </ItemGroup>
          );
        })}
      </div>
      <IndexRail {...railProps} style={{ position: "absolute", top: 0, right: 0 }}>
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
    docs: { description: { story: "Scroll the list to move the active mark. Both grouped examples call event.preventDefault() and document.getElementById(id)?.scrollIntoView() in the rail link's onClick so scrubbing leaves the URL and history intact. Set scroll-margin-top on targets below a sticky header." } },
  },
  render: (args) => <AlphabeticalExample railProps={args} followsScroll />,
};
