import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../index";

const meta = {
  title: "Components/Select",
  component: Select,
  args: { disabled: false, required: false },
  argTypes: {
    value: {
      description: "Selected item value in controlled mode. Update it in onValueChange.",
      control: false,
    },
    defaultValue: {
      description: "Initially selected item value in uncontrolled mode.",
      control: false,
    },
    onValueChange: { description: "Called with the selected item value when selection changes." },
    open: {
      description: "Controlled open state. Update it in onOpenChange.",
      control: false,
    },
    onOpenChange: { description: "Called when the list requests an open state change." },
    name: {
      description: "Form field name. The selected item's value is submitted under this name.",
      control: "text",
    },
    required: {
      description: "Requires a selection for native form validation.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      description: "Disables the trigger. Use it while options load. Set disabled on SelectItem to disable one option.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          `Use Select to choose one option from a list. Compose SelectTrigger with SelectValue, and place each SelectItem inside SelectContent. Associate a Label with the trigger and give SelectValue a descriptive placeholder.

Press Enter, Space, or an arrow key to open the list. Use the arrow keys or type to find an option, Enter to select it, and Escape to close. Disabled options are skipped.`,
      },
    },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

function VisibilityExample({
  id,
  error,
  ...props
}: ComponentProps<typeof Select> & { id: string; error?: string }) {
  const errorId = `${id}-error`;

  return (
    <div className="catalog-field">
      <Label htmlFor={id}>Visibility</Label>
      <Select {...props}>
        <SelectTrigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        >
          <SelectValue placeholder="Choose visibility" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="private">Private</SelectItem>
          <SelectItem value="team">Team</SelectItem>
          <SelectItem value="public" disabled>
            Public (unavailable)
          </SelectItem>
        </SelectContent>
      </Select>
      {error && <p id={errorId} className="catalog-error">{error}</p>}
    </div>
  );
}

export const Default: Story = {
  render: (args) => <VisibilityExample {...args} id="select-default" />,
};

export const Disabled: Story = {
  args: { disabled: true },
  parameters: {
    docs: { description: { story: "Set disabled on Select to prevent the list from opening." } },
  },
  render: (args) => <VisibilityExample {...args} id="select-disabled" />,
};

export const Invalid: Story = {
  parameters: {
    docs: { description: { story: "Put aria-invalid and aria-describedby on SelectTrigger and associate it with a visible message." } },
  },
  render: (args) => (
    <VisibilityExample {...args} id="select-invalid" error="Choose a visibility." />
  ),
};

export const Controlled: Story = {
  parameters: {
    docs: { description: { story: "Use value and onValueChange to keep the selection in your application. Choose an option to update the status." } },
  },
  render: function ControlledExample(args) {
    const [value, setValue] = useState("private");

    return (
      <div className="catalog-stack">
        <VisibilityExample {...args} id="select-controlled" value={value} onValueChange={setValue} />
        <p role="status" className="catalog-muted">Selected: {value}</p>
      </div>
    );
  },
};
