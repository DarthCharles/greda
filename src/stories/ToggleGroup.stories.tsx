import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToggleGroup, ToggleGroupItem } from "../index";

const meta = {
  title: "Components/Toggle Group",
  component: ToggleGroup,
  argTypes: {
    type: {
      description: "Use single to allow one pressed item or multiple to allow several.",
      control: false,
    },
    variant: {
      description: "Variant applied to the group's items when supplied.",
      control: "select",
      options: ["default", "outline"],
    },
    size: {
      description: "Size applied to the group's items when supplied.",
      control: "select",
      options: ["default", "sm"],
    },
    value: { description: "Controlled selection. Use a string in single mode or an array in multiple mode.", control: false },
    defaultValue: { description: "Initial selection for an uncontrolled group.", control: false },
    onValueChange: { description: "Receives the current selection when it changes." },
    disabled: { description: "Disables the entire group. Set disabled on ToggleGroupItem to disable one choice." },
    asChild: {
      description: "Applies the group's props and ref to one child element.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Use ToggleGroup with ToggleGroupItem for related choices. Give the group an accessible name and each item a unique value. Use arrow keys to move focus and Space or Enter to toggle an item. In type="single", unpressing the selected item calls onValueChange with an empty string. To keep an item pressed, ignore the empty value in controlled state, as shown in the Controlled example.',
      },
    },
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const alignments = (
  <>
    <ToggleGroupItem value="left">Left</ToggleGroupItem>
    <ToggleGroupItem value="center">Center</ToggleGroupItem>
    <ToggleGroupItem value="right">Right</ToggleGroupItem>
  </>
);

export const Default: Story = {
  args: { type: "single", "aria-label": "Alignment", defaultValue: "left", children: alignments },
};

export const Variants: Story = {
  args: { type: "single" },
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Set variant on the group to apply it to every item." } },
  },
  render: () => (
    <div className="catalog-stack">
      <ToggleGroup type="single" aria-label="Default alignment" variant="default" defaultValue="left">
        {alignments}
      </ToggleGroup>
      <ToggleGroup type="single" aria-label="Outline alignment" variant="outline" defaultValue="left">
        {alignments}
      </ToggleGroup>
    </div>
  ),
};

export const Sizes: Story = {
  args: { type: "single" },
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Set size on the group to apply it to every item." } },
  },
  render: () => (
    <div className="catalog-stack">
      <ToggleGroup type="single" aria-label="Small alignment" variant="outline" size="sm" defaultValue="left">
        {alignments}
      </ToggleGroup>
      <ToggleGroup type="single" aria-label="Default alignment" variant="outline" size="default" defaultValue="left">
        {alignments}
      </ToggleGroup>
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    type: "single",
    "aria-label": "Alignment",
    defaultValue: "left",
    children: (
      <>
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="center" disabled>Center</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </>
    ),
  },
  parameters: {
    docs: { description: { story: "Use the arrow keys to move between Left and Right. Focus skips the disabled Center option." } },
  },
};

export const SingleSelection: Story = {
  name: "Controlled",
  args: { type: "single" },
  parameters: {
    docs: { description: { story: "Activate the pressed item again to see how the controlled group keeps one choice pressed." } },
  },
  render: function ControlledExample({ variant, size, disabled }) {
    const [value, setValue] = useState("left");

    return (
      <ToggleGroup
        type="single"
        aria-label="Alignment"
        variant={variant}
        size={size}
        disabled={disabled}
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue !== "") setValue(nextValue);
        }}
      >
        {alignments}
      </ToggleGroup>
    );
  },
};

export const MultipleSelection: Story = {
  args: {
    type: "multiple",
    "aria-label": "Text formatting",
    defaultValue: ["bold", "italic"],
    children: (
      <>
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
        <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
      </>
    ),
  },
  parameters: {
    docs: { description: { story: "Toggle any combination of formatting options." } },
  },
};

export const WrappingChips: Story = {
  args: { type: "multiple", variant: "outline", size: "sm" },
  parameters: {
    docs: { description: { story: "Chips wrap within the available width and keep their full hit areas on each row." } },
  },
  render: ({ variant, size, disabled }) => (
    <div className="catalog-field" style={{ maxWidth: "16rem" }}>
      <ToggleGroup type="multiple" aria-label="Topics" variant={variant} size={size} disabled={disabled} defaultValue={["Design"]}>
        {["Design", "Research", "Writing", "Testing", "Planning", "Support", "Data", "Operations"].map((topic) => (
          <ToggleGroupItem key={topic} value={topic}>{topic}</ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  ),
};
