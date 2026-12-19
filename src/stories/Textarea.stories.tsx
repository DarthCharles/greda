import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label, Textarea } from "../index";

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  args: { disabled: false },
  argTypes: {
    rows: {
      description: "Initial height in lines of text.",
      control: "number",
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
          "Use Textarea for multiline entry. Provide a visible Label and associate validation messages with aria-describedby. Press Tab to focus the field. It fills the width of its container and accepts native textarea props.",
      },
    },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { placeholder: "Enter a description" },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="textarea-default">Description</Label>
      <Textarea {...args} id="textarea-default" />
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
      <Label htmlFor="textarea-disabled">Description</Label>
      <Textarea {...args} id="textarea-disabled" />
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
      <Label htmlFor="textarea-invalid">Description</Label>
      <Textarea {...args} id="textarea-invalid" aria-describedby="textarea-error" />
      <p id="textarea-error" className="catalog-error">
        Enter a description.
      </p>
    </div>
  ),
};
