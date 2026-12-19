import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input, Label } from "../index";

const meta = {
  title: "Components/Label",
  component: Label,
  argTypes: {
    htmlFor: {
      description: "The id of the field this label names.",
      control: false,
    },
    children: {
      description: "Visible label text.",
      control: "text",
    },
    asChild: {
      description: "Applies the label's props and ref to one child element.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Use Label to name a form field. Match htmlFor to the field's id, or wrap a native field. Clicking the label focuses its field. Show disabled and invalid states on the field itself.",
      },
    },
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { children: "Display name" },
  render: (args) => (
    <div className="catalog-field">
      <Label {...args} htmlFor="label-default" />
      <Input id="label-default" />
    </div>
  ),
};
