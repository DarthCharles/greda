import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input, Label } from "../index";

const meta = {
  title: "Components/Input",
  component: Input,
  args: { type: "text", disabled: false },
  argTypes: {
    type: {
      description: "Native input type. Choose the type that matches the value so browsers offer the right keyboard and validation.",
      control: "select",
      options: ["text", "email", "password", "search", "tel", "url", "number"],
      table: { defaultValue: { summary: "text" } },
    },
    placeholder: {
      description: "Example or hint shown while the field is empty. It does not replace a visible Label.",
      control: "text",
    },
    disabled: {
      description: "Prevents editing and omits the value from form submission.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    required: {
      description: "Requires a value for native form validation.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    "aria-invalid": {
      description: "Marks the value as invalid and applies the destructive border. Associate the message with aria-describedby.",
      control: "boolean",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Use Input for single-line entry. Provide a visible Label and associate validation messages with aria-describedby. Press Tab to focus the field. It fills the width of its container and accepts native input props.",
      },
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { placeholder: "Enter a description" },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="input-default">Description</Label>
      <Input {...args} id="input-default" />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Unavailable" },
  parameters: {
    docs: { description: { story: "A disabled field cannot be focused or edited, and its value is not submitted." } },
  },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="input-disabled">Description</Label>
      <Input {...args} id="input-disabled" />
    </div>
  ),
};

export const Invalid: Story = {
  args: { "aria-invalid": true },
  parameters: {
    docs: { description: { story: "Set aria-invalid on the field and point aria-describedby to a visible message that explains how to fix the value." } },
  },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="input-invalid">Description</Label>
      <Input {...args} id="input-invalid" aria-describedby="input-error" />
      <p id="input-error" className="catalog-error">
        Enter a description.
      </p>
    </div>
  ),
};
