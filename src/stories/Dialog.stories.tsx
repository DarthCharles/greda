import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from "../index";

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  args: { modal: true },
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
    onOpenChange: { description: "Called with the next visibility state when the dialog opens or dismisses." },
    modal: {
      description: "When true, focus stays inside the dialog and the backdrop blocks outside interaction.",
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          `Use Dialog for a short task or decision that interrupts the page. Always include DialogTitle. Add DialogDescription for introductory text, or pass \`aria-describedby={undefined}\` to DialogContent when omitting it. Show loading and error states inside the form.

Press Enter or Space on the trigger to open the dialog. Tab and Shift+Tab stay inside it. Press Escape or click outside to dismiss it and return focus to the trigger. Set --dialog-width to change its width.`,
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

function ProfileExample({
  nativeBackdrop,
  id,
  ...props
}: ComponentProps<typeof Dialog> & { nativeBackdrop?: boolean; id: string }) {
  const Fields = nativeBackdrop ? "form" : "div";

  return (
    <Dialog {...props}>
      <DialogTrigger asChild>
        <Button>Edit profile</Button>
      </DialogTrigger>
      <DialogContent nativeBackdrop={nativeBackdrop}>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Update your public display name.</DialogDescription>
        <Fields className="catalog-stack" method={nativeBackdrop ? "dialog" : undefined}>
          <div className="catalog-field catalog-field-fluid">
            <Label htmlFor={id}>Name</Label>
            <Input id={id} defaultValue="Alex" />
          </div>
          {nativeBackdrop ? (
            <Button type="submit">Done</Button>
          ) : (
            <DialogClose asChild><Button>Done</Button></DialogClose>
          )}
        </Fields>
      </DialogContent>
    </Dialog>
  );
}

export const Default: Story = {
  render: (args) => <ProfileExample {...args} id="dialog-name" />,
};

export const Controlled: Story = {
  parameters: {
    docs: { description: { story: "Use open and onOpenChange to keep visibility in your application. Open and dismiss the dialog to update the status." } },
  },
  render: function ControlledExample(args) {
    const [open, setOpen] = useState(false);

    return (
      <div className="catalog-row">
        <ProfileExample {...args} id="dialog-controlled-name" open={open} onOpenChange={setOpen} />
        <p role="status" className="catalog-muted">{open ? "Open" : "Closed"}</p>
      </div>
    );
  },
};

export const NativeBackdrop: Story = {
  parameters: {
    docs: {
      description: {
        story: "Standalone iOS and iPadOS web apps use the native backdrop automatically. This example sets nativeBackdrop to true to show it in a regular browser tab. Set it to false to use the fixed backdrop. Nested Greda overlays stay inside the native dialog.",
      },
    },
  },
  render: (args) => <ProfileExample {...args} id="dialog-native-name" nativeBackdrop />,
};
