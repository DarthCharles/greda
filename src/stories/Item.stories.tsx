import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Badge,
  Card,
  CardHeader,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupHeader,
  ItemSeparator,
  ItemTitle,
} from "../index";
import { ChevronRight } from "../icons";

const meta = {
  title: "Components/Item",
  component: Item,
  args: { variant: "default", size: "default", inset: "default" },
  argTypes: {
    variant: {
      description: "Choose a transparent, outlined, or muted row.",
      table: { defaultValue: { summary: "default" } },
    },
    size: {
      description: "Use sm for less vertical padding and a tighter gap.",
      table: { defaultValue: { summary: "default" } },
    },
    inset: {
      description: "Use flush to align the row content with the surrounding column. Interactive rows keep their hover fill, focus ring, and minimum height.",
      control: "select",
      options: ["default", "flush"],
      table: { defaultValue: { summary: "default" } },
    },
    asChild: {
      description: "Apply the row to one child element. An anchor or button retains its native keyboard behavior and gets a 48 px minimum height.",
      table: { defaultValue: { summary: "false" } },
      control: false,
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Use Item to compose a row with a title, optional description, and trailing actions. Use ItemGroupHeader to give an ItemGroup a heading and accessible name. When the entire row is interactive, use asChild with one link or button and keep other interactive controls outside it.",
      },
    },
  },
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <ItemContent>
        <ItemTitle>Project notes</ItemTitle>
        <ItemDescription>Decisions and open questions from the planning session.</ItemDescription>
      </ItemContent>
    ),
  },
};

export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Use outline or muted when a row needs to stand apart from its surroundings." } },
  },
  render: () => (
    <div className="catalog-stack">
      <Item variant="default">
        <ItemContent>
          <ItemTitle>Default</ItemTitle>
          <ItemDescription>Decisions and open questions from the planning session.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>Outline</ItemTitle>
          <ItemDescription>Decisions and open questions from the planning session.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted">
        <ItemContent>
          <ItemTitle>Muted</ItemTitle>
          <ItemDescription>Decisions and open questions from the planning session.</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const Sizes: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Use sm in dense lists for less vertical padding and a tighter gap." } },
  },
  render: () => (
    <div className="catalog-stack">
      <Item variant="outline" size="sm">
        <ItemContent>
          <ItemTitle>Small</ItemTitle>
          <ItemDescription>Decisions and open questions from the planning session.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline" size="default">
        <ItemContent>
          <ItemTitle>Default</ItemTitle>
          <ItemDescription>Decisions and open questions from the planning session.</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const LinkWithChevron: Story = {
  parameters: {
    docs: { description: { story: "Tab to the row and press Enter to follow the link. The chevron is decorative." } },
  },
  render: (args) => (
    <Item {...args} asChild>
      <a href="#">
        <ItemContent>
          <ItemTitle>Project settings</ItemTitle>
        </ItemContent>
        <ItemActions><ChevronRight size={16} aria-hidden="true" /></ItemActions>
      </a>
    </Item>
  ),
};

const statusBadges = (
  <ItemActions>
    <Badge variant="info">Draft</Badge>
    <Badge variant="outline">Shared</Badge>
  </ItemActions>
);

export const TrailingBadges: Story = {
  args: {
    variant: "outline",
    children: (
      <>
        <ItemContent>
          <ItemTitle>Project notes</ItemTitle>
        </ItemContent>
        {statusBadges}
      </>
    ),
  },
  parameters: {
    docs: { description: { story: "Noninteractive badges can share the trailing space in ItemActions." } },
  },
};

const groups = [
  { title: "Project documents", links: ["Project brief", "Meeting notes", "Decision log"] },
  { title: "Team resources", links: ["Contact list", "Working agreements", "Team calendar"] },
];

export const GroupedList: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: "Use one ItemGroupHeader per group. Its title labels the group automatically. The count appears beside the heading, and a consumer-supplied accessible name takes precedence. In a scrolling list, set sticky on the header to keep it in view until its group ends. The header's tinted band covers the rows that scroll below it. Set scroll-margin-top on the rows so keyboard focus stays visible below it.",
      },
    },
  },
  render: () => (
    <div className="catalog-stack">
      {groups.map(({ title, links }) => (
        <ItemGroup key={title}>
          <ItemGroupHeader title={title} count={links.length} level={2} />
          {links.map((link) => (
            <Item key={link} size="sm" asChild>
              <a href="#">
                <ItemContent><ItemTitle>{link}</ItemTitle></ItemContent>
              </a>
            </Item>
          ))}
        </ItemGroup>
      ))}
    </div>
  ),
};

export const LongTitle: Story = {
  args: {
    variant: "muted",
    children: (
      <>
        <ItemContent>
          <ItemTitle>Notes from the cross-team planning session for the next project milestone</ItemTitle>
        </ItemContent>
        {statusBadges}
      </>
    ),
  },
  parameters: {
    docs: { description: { story: "Narrow the viewport to see the title wrap while the badges keep their width." } },
  },
};

export const Flush: Story = {
  args: { inset: "flush", size: "sm" },
  parameters: {
    docs: { description: { story: "Use inset=\"flush\" to align the row titles and separator with the heading in a padded column." } },
  },
  render: (args) => (
    <Card className="w-96 max-w-full">
      <CardHeader>
        <h2 id="item-project-files" className="text-subtitle">Project files</h2>
        <ItemGroup aria-labelledby="item-project-files">
          <Item {...args} asChild>
            <a href="#item-project-files">
              <ItemContent><ItemTitle>Project brief</ItemTitle></ItemContent>
            </a>
          </Item>
          <ItemSeparator />
          <Item {...args} asChild>
            <a href="#item-project-files">
              <ItemContent><ItemTitle>Meeting notes</ItemTitle></ItemContent>
            </a>
          </Item>
        </ItemGroup>
      </CardHeader>
    </Card>
  ),
};
