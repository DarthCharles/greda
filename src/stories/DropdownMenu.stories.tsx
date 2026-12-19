import { useId, useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Ellipsis } from "../icons";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../index";

const meta = {
  title: "Components/Dropdown Menu",
  component: DropdownMenu,
  argTypes: {
    defaultOpen: {
      control: false,
      description: "Initial open state for an uncontrolled menu.",
      table: { defaultValue: { summary: "false" } },
    },
    open: {
      control: false,
      description: "Controlled open state. Update it in onOpenChange.",
    },
    onOpenChange: { description: "Runs when the menu requests an open state change." },
    modal: {
      control: "boolean",
      description: "Keeps focus and interaction within the open menu by default.",
      table: { defaultValue: { summary: "true" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Group overflow actions in a menu opened by a named trigger. Compose the trigger with Button using asChild. Use the arrow keys, Home, End, or typeahead to move through items, Enter or Space to activate, and Escape to close and return to the trigger. Menu items are at least 32 px tall.",
      },
    },
  },
} satisfies Meta<typeof DropdownMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

function MoreActionsTrigger() {
  return (
    <DropdownMenuTrigger asChild>
      <Button size="icon" aria-label="More actions">
        <Ellipsis aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
  );
}

export const Default: Story = {
  render: (args) => (
    <DropdownMenu {...args}>
      <MoreActionsTrigger />
      <DropdownMenuContent align="start">
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
        <DropdownMenuItem disabled>Share</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const Controlled: Story = {
  parameters: {
    docs: { description: { story: "Use open and onOpenChange to keep visibility in your application. Open and dismiss the menu to update the status." } },
  },
  render: function ControlledExample(args) {
    const [open, setOpen] = useState(false);

    return (
      <div className="catalog-row">
        <DropdownMenu {...args} open={open} onOpenChange={setOpen}>
          <MoreActionsTrigger />
          <DropdownMenuContent align="start">
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <p role="status" className="catalog-muted">{open ? "Open" : "Closed"}</p>
      </div>
    );
  },
};

export const Destructive: Story = {
  parameters: {
    docs: {
      description: {
        story: "Use variant=\"destructive\" on a DropdownMenuItem for an action that removes data. Use the arrow keys to see its destructive focus style.",
      },
    },
  },
  render: (args) => (
    <DropdownMenu {...args}>
      <MoreActionsTrigger />
      <DropdownMenuContent align="start">
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

function ViewOptions(args: ComponentProps<typeof DropdownMenu>) {
  const densityLabel = useId();
  const [showDetails, setShowDetails] = useState(true);
  const [density, setDensity] = useState("comfortable");

  return (
    <DropdownMenu {...args}>
      <MoreActionsTrigger />
      <DropdownMenuContent align="start">
        <DropdownMenuCheckboxItem checked={showDetails} onCheckedChange={setShowDetails}>
          Show details
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel id={densityLabel} inset>Density</DropdownMenuLabel>
        <DropdownMenuRadioGroup aria-labelledby={densityLabel} value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const CheckboxAndRadio: Story = {
  parameters: {
    docs: {
      description: {
        story: "Toggle Show details or choose one density. Reopen the menu and use the arrow keys to see the check and radio markers stay with the selected values as the highlight moves.",
      },
    },
  },
  render: (args) => <ViewOptions {...args} />,
};

export const Submenu: Story = {
  parameters: {
    docs: {
      description: {
        story: "Open Export with the pointer or Right Arrow. In this left-to-right example, Left Arrow closes the submenu and returns focus to Export.",
      },
    },
  },
  render: (args) => (
    <DropdownMenu {...args}>
      <MoreActionsTrigger />
      <DropdownMenuContent align="start">
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Download CSV</DropdownMenuItem>
            <DropdownMenuItem>Download PDF</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
