import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Input,
  Label,
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "../index";

const meta = {
  title: "Components/Popover",
  component: Popover,
  args: { placement: "bottom", sideOffset: 4, modal: false, children: undefined },
  argTypes: {
    children: { control: false },
    open: {
      description: "Controlled visibility. Update it in onOpenChange.",
      control: false,
    },
    defaultOpen: {
      description: "Initial visibility in uncontrolled mode.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
    onOpenChange: { description: "Called with the next visibility state when the popover opens or dismisses." },
    modal: {
      description: "Traps focus and blocks outside interaction. Include a PopoverClose control when true.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    placement: {
      description: "Preferred side, with optional -start or -end alignment. The popover moves to another side when space runs out.",
      control: "select",
      options: [
        "top", "top-start", "top-end",
        "right", "right-start", "right-end",
        "bottom", "bottom-start", "bottom-end",
        "left", "left-start", "left-end",
      ],
      table: { defaultValue: { summary: "bottom" } },
    },
    sideOffset: {
      description: "Gap in pixels between the trigger or anchor and the content.",
      control: "number",
      table: { defaultValue: { summary: "4" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          `Use Popover to show details or a few controls next to their trigger. Compose PopoverTrigger and PopoverContent, and give the content an aria-label or aria-labelledby. Set its width with className; long content scrolls within the viewport. For a longer task, use Dialog or Drawer.

Press Enter or Space on the trigger to open the popover and move focus into it. Tab and Shift+Tab cycle through its controls. Press Escape to close it and return focus to the trigger. Clicking outside also dismisses it.`,
      },
    },
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="catalog-stack">
      <Button variant="outline">Continue editing</Button>
      <Popover {...args}>
        <PopoverTrigger asChild><Button variant="outline">Edit dimensions</Button></PopoverTrigger>
        <PopoverContent aria-label="Dimensions">
          <div className="catalog-stack">
            <div className="catalog-field">
              <Label htmlFor="popover-width">Width</Label>
              <Input id="popover-width" defaultValue="100%" />
            </div>
            <PopoverClose asChild><Button>Done</Button></PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  ),
};

export const Controlled: Story = {
  args: { placement: "right-start", sideOffset: 8 },
  parameters: {
    docs: { description: { story: "Use open and onOpenChange to keep visibility in application state. This example opens to the right, aligned with the start of the trigger." } },
  },
  render: function ControlledExample(args) {
    const [open, setOpen] = useState(false);

    return (
      <Popover {...args} open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild><Button variant="outline">Details</Button></PopoverTrigger>
        <PopoverContent aria-label="Details">
          <p>Controlled state, aligned to the start of the trigger.</p>
          <PopoverClose asChild><Button>Close details</Button></PopoverClose>
        </PopoverContent>
      </Popover>
    );
  },
};

export const CustomAnchor: Story = {
  args: { placement: "bottom-start" },
  parameters: {
    docs: { description: { story: "Wrap an element in PopoverAnchor to position the content against it instead of the trigger." } },
  },
  render: (args) => (
    <Popover {...args}>
      <PopoverAnchor asChild>
        <section className="catalog-stack" aria-label="Delivery card">
          <PopoverTrigger asChild><Button variant="outline">Delivery details</Button></PopoverTrigger>
          <p>Deliver to the workshop reception.</p>
        </section>
      </PopoverAnchor>
      <PopoverContent aria-label="Delivery details">
        <p>This panel is positioned below the whole card.</p>
        <PopoverClose asChild><Button>Done</Button></PopoverClose>
      </PopoverContent>
    </Popover>
  ),
};

export const Modal: Story = {
  args: { modal: true },
  parameters: {
    docs: { description: { story: "Set modal to keep focus inside and block outside interaction until the popover closes." } },
  },
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild><Button>Review changes</Button></PopoverTrigger>
      <PopoverContent aria-label="Review changes">
        <p>Focus stays here until you close the popover.</p>
        <PopoverClose asChild><Button>Finish review</Button></PopoverClose>
      </PopoverContent>
    </Popover>
  ),
};

export const Disabled: Story = {
  parameters: {
    docs: { description: { story: "Disable the trigger to prevent the popover from opening. With asChild, set disabled on the composed Button." } },
  },
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild><Button disabled>Unavailable</Button></PopoverTrigger>
      <PopoverContent aria-label="Unavailable details">Details</PopoverContent>
    </Popover>
  ),
};
