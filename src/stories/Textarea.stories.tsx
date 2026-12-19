import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea, Label } from "../index";

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Use Textarea for multiline entry. Provide a visible Label and associate validation messages with aria-describedby. Tab focuses the control with a visible ring. Use rows to set the initial height. The field uses the theme's surface-raised background.",
      },
    },
  },
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  render: () => (
    <div className="catalog-field">
      <Label htmlFor="value">Description</Label>
      <Textarea id="value" placeholder="Enter a description" />
    </div>
  ),
};
export const Disabled: Story = {
  render: () => (
    <div className="catalog-field">
      <Label htmlFor="disabled">Description</Label>
      <Textarea id="disabled" disabled defaultValue="Unavailable" />
    </div>
  ),
};
export const Invalid: Story = {
  render: () => (
    <div className="catalog-field">
      <Label htmlFor="invalid">Description</Label>
      <Textarea id="invalid" aria-invalid="true" aria-describedby="error" />
      <p id="error" className="catalog-error">
        Enter a description.
      </p>
    </div>
  ),
};
