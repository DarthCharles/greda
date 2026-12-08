import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../index";

const variants = ["default", "secondary", "outline", "destructive", "warning", "info", "success"] as const;

const meta = {
  title: "Components/Badge",
  component: Badge,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Use Badge for short, noninteractive labels. Include visible text that communicates the status, such as ‘Payment due’ or ‘Verified’. Use the toolbar to preview labels in light and dark mode.",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...variants],
      description: "Sets the badge color. The background stays stable on hover.",
      table: { defaultValue: { summary: "default" } },
    },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { children: "Active" } };
export const Variants: Story = {
  parameters: {
    docs: {
      description: {
        story: "Use warning for an item that needs attention, info for an update, and success for a confirmed outcome.",
      },
    },
  },
  render: () => (
    <div className="catalog-row">
      {variants.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
};
