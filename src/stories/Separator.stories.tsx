import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "../index";

const meta = {
  title: "Components/Separator",
  component: Separator,
  args: { orientation: "horizontal", decorative: true },
  argTypes: {
    orientation: {
      description: "Horizontal fills the available width. Vertical fills the height of its container.",
      table: { defaultValue: { summary: "horizontal" } },
    },
    decorative: {
      description: "Set to false to expose the separator to assistive technology.",
      table: { defaultValue: { summary: "true" } },
    },
    asChild: {
      description: "Applies the separator's props and ref to one child element.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: "Use Separator to divide adjacent content. Set decorative={false} when the division conveys structure that assistive technology should announce.",
      },
    },
  },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="catalog-stack">
      <p>Changes save automatically.</p>
      <div style={{ height: "1.5rem" }}>
        <Separator {...args} />
      </div>
      <p>Version history is available to editors.</p>
    </div>
  ),
};

export const Vertical: Story = {
  args: { orientation: "vertical" },
  parameters: {
    docs: {
      description: { story: "Give the container a height so the vertical separator has space to fill." },
    },
  },
  render: (args) => (
    <div className="catalog-row" style={{ height: "1.5rem" }}>
      <span>12 files</span>
      <Separator {...args} />
      <span>3 folders</span>
    </div>
  ),
};
