import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../index";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  argTypes: {
    open: {
      description: "Controlled visibility. Update it in onOpenChange.",
      control: false,
    },
    defaultOpen: {
      description: "Initial visibility in uncontrolled mode.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
    onOpenChange: { description: "Called when the tooltip requests a visibility change." },
    delayDuration: {
      description: "Milliseconds between the pointer entering the trigger and the tooltip opening. Overrides the value on TooltipProvider.",
      control: "number",
      table: { defaultValue: { summary: "700" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          `Use Tooltip for supplementary information about a control. Wrap your app or section in TooltipProvider, and give the trigger its own accessible name. Keep interactive content and critical errors out of the tooltip. To explain a disabled action, use visible text beside it.

The tooltip opens on hover or keyboard focus. Press Escape to dismiss it. Set --tooltip-width to change where the text wraps.`,
      },
    },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <TooltipProvider>
      <Tooltip {...args}>
        <TooltipTrigger asChild>
          <Button variant="outline">Details</Button>
        </TooltipTrigger>
        <TooltipContent>More information about this action.</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
};
