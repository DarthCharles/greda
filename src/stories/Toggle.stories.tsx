import type { Meta, StoryObj } from "@storybook/react-vite";
import { Toggle } from "../index";
import { Bold } from "../icons";

const meta = {
  title: "Components/Toggle",
  component: Toggle,
  args: { variant: "default", size: "default" },
  argTypes: {
    variant: {
      description: "Use outline to show a border and surface in the unpressed state.",
      table: { defaultValue: { summary: "default" } },
    },
    size: {
      description: "Both sizes are 32 px tall. Use sm for less horizontal padding and smaller text.",
      table: { defaultValue: { summary: "default" } },
    },
    pressed: {
      description: "Controlled pressed state. Update it in onPressedChange.",
      control: false,
    },
    defaultPressed: {
      description: "Initial pressed state for an uncontrolled toggle.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      description: "Prevents activation and removes the button from the tab order.",
      table: { defaultValue: { summary: "false" } },
    },
    asChild: {
      description: "Applies the toggle's props and ref to one child element.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Use Toggle for a setting that can be pressed or unpressed. Give icon-only toggles an accessible name that stays stable across both states. Press Space or Enter to toggle a focused button.",
      },
    },
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { "aria-label": "Bold", children: <Bold aria-hidden="true" /> },
};

export const Outline: Story = {
  args: { variant: "outline", children: "Show grid" },
  parameters: {
    docs: { description: { story: "Activate the toggle to compare the outlined and pressed states." } },
  },
};

export const Disabled: Story = {
  args: { disabled: true, children: "Show grid" },
  parameters: {
    docs: { description: { story: "The unavailable toggle cannot be activated." } },
  },
};
