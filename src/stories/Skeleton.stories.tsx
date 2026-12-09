import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "../index";

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  tags: ["autodocs"],
  args: { className: "h-md w-3xl" },
  argTypes: {
    className: {
      control: "text",
      description: "Set the placeholder's height and width with CSS classes.",
    },
    "aria-hidden": {
      control: "boolean",
      description: "Hides the decorative placeholder from assistive technology by default.",
      table: { defaultValue: { summary: "true" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Reserve space while content loads. Size the placeholder to fit the content it replaces. The consumer must communicate loading, for example by setting aria-busy on the region being updated. The pulse respects reduced motion preferences.",
      },
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ListRow: Story = {
  parameters: {
    docs: { description: { story: "Pair a square with two bars to reserve space for a thumbnail and text." } },
    controls: { disable: true },
  },
  render: () => (
    <div className="catalog-row">
      <Skeleton className="size-2xl" />
      <div className="catalog-field w-3xl">
        <Skeleton className="h-md w-xl" />
        <Skeleton className="h-md w-full" />
      </div>
    </div>
  ),
};

export const Card: Story = {
  parameters: {
    docs: { description: { story: "Stack three bars to reserve space for a card's title and body." } },
    controls: { disable: true },
  },
  render: () => (
    <div className="catalog-stack">
      <Skeleton className="h-lg w-3xl" />
      <Skeleton className="h-md w-full" />
      <Skeleton className="h-md w-3/4" />
    </div>
  ),
};
