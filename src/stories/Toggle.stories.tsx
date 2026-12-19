import { useState } from "react";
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

export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Use outline when the unpressed toggle needs a visible boundary." } },
  },
  render: () => (
    <div className="catalog-row">
      <Toggle>Default</Toggle>
      <Toggle variant="outline">Outline</Toggle>
    </div>
  ),
};

export const Sizes: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Both sizes have the same height. Use sm for smaller text and less horizontal padding." } },
  },
  render: () => (
    <div className="catalog-row">
      <Toggle variant="outline" size="sm">Small</Toggle>
      <Toggle variant="outline">Default</Toggle>
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, children: "Show grid" },
  parameters: {
    docs: { description: { story: "The unavailable toggle cannot be activated." } },
  },
};

export const Controlled: Story = {
  args: { children: "Show grid" },
  parameters: {
    docs: { description: { story: "Use pressed and onPressedChange to keep the state in your application. Activate the toggle to update the status." } },
  },
  render: function ControlledExample(args) {
    const [pressed, setPressed] = useState(false);

    return (
      <div className="catalog-row">
        <Toggle {...args} pressed={pressed} onPressedChange={setPressed} />
        <p role="status" className="catalog-muted">{pressed ? "Grid visible" : "Grid hidden"}</p>
      </div>
    );
  },
};

export const Outline: Story = {
  args: { variant: "outline", children: "Show grid" },
  parameters: {
    docs: { description: { story: "Activate the toggle to compare the outlined and pressed states." } },
  },
};
