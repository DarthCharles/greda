import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Drawer,
  type DrawerProps,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../index";
import { X } from "../icons";

const meta = {
  title: "Components/Drawer",
  component: Drawer,
  subcomponents: {
    DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle,
    DrawerDescription, DrawerFooter, DrawerClose, DrawerHandle,
  },
  args: { defaultOpen: false, modal: true, direction: "bottom", autoFocus: true, fixedHeight: false },
  argTypes: {
    children: { control: false },
    open: {
      description: "Current visibility in controlled mode. Update it from onOpenChange.",
      control: false,
    },
    defaultOpen: {
      description: "Initial visibility in uncontrolled mode.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    onOpenChange: {
      description: "Called with the next visibility state when the drawer opens or dismisses.",
      control: false,
    },
    modal: {
      description: "When true, the backdrop blocks outside interaction and focus stays inside the drawer.",
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
    },
    direction: {
      description: "Viewport edge where the drawer opens.",
      options: ["bottom", "top", "left", "right"],
      control: "select",
      table: { defaultValue: { summary: "bottom" } },
    },
    autoFocus: {
      description: "Moves focus into the drawer on open. Set to false if you manage initial focus yourself.",
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
    },
    fixedHeight: {
      description: "Keeps a bottom drawer at 90% of the dynamic viewport height, with room for safe-area insets. Set the scroll region to flex: 1, min-height: 0, and overflow-y: auto to fill the space between the header and footer.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Open a panel from a viewport edge to show details or related actions. Always include DrawerTitle and a visible DrawerClose control. Add DrawerDescription for introductory text. When omitting it, pass \`aria-describedby={undefined}\` to DrawerContent.

Press Enter or Space on the trigger to open the drawer. In modal mode, Tab and Shift+Tab stay inside it. Dismiss the drawer with its Close button, Escape, or a tap on the backdrop. Add DrawerHandle to let users swipe toward the opening edge to dismiss. An empty DrawerHandle renders a visible grip. Closing returns focus to the trigger. Use DrawerTrigger and DrawerClose with Button through asChild for button variants, sizes, and disabled states. For long content, use a named, keyboard-focusable scroll region with \`min-height: 0\` and \`overflow-y: auto\` to keep the footer visible.`,
      },
    },
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

function BottomDrawerExample({
  children: _children,
  nativeBackdrop,
  ...props
}: DrawerProps & { nativeBackdrop?: boolean }) {
  return (
    <Drawer key={String(props.defaultOpen)} {...props}>
      <DrawerTrigger asChild>
        <Button variant="outline">Delivery window</Button>
      </DrawerTrigger>
      <DrawerContent nativeBackdrop={nativeBackdrop}>
        <DrawerHandle />
        <DrawerHeader>
          <DrawerTitle>Delivery window</DrawerTitle>
          <DrawerDescription>Your order is due Friday between 9 am and noon.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose asChild><Button>Close</Button></DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export const Default: Story = {
  render: (args) => <BottomDrawerExample {...args} />,
};

export const Controlled: Story = {
  parameters: {
    docs: { description: { story: "Use open and onOpenChange to keep visibility in your application. Open and dismiss the drawer to update the status." } },
  },
  render: function ControlledExample(args) {
    const [open, setOpen] = useState(false);

    return (
      <div className="catalog-row">
        <BottomDrawerExample {...args} open={open} onOpenChange={setOpen} />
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
  render: (args) => <BottomDrawerExample {...args} nativeBackdrop />,
};

export const Right: Story = {
  args: { direction: "right" },
  parameters: {
    docs: { description: { story: "Set direction to right for a full-height panel. Use the Close button in the header to dismiss the drawer." } },
  },
  render: ({ children: _children, ...args }) => (
    <Drawer key={String(args.defaultOpen)} {...args}>
      <DrawerTrigger asChild>
        <Button variant="outline">Delivery window</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div
          style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "start", gap: "var(--space-md)" }}
        >
          <DrawerHeader>
            <DrawerTitle>Delivery window</DrawerTitle>
            <DrawerDescription>Your order is due Friday between 9 am and noon.</DrawerDescription>
          </DrawerHeader>
          <DrawerClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close delivery window">
              <X aria-hidden="true" />
            </Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  ),
};

export const FixedHeight: Story = {
  args: { fixedHeight: true },
  parameters: {
    docs: { description: { story: "Switch between the short preview and the full list. The drawer keeps its height, and the full list scrolls between the header and footer." } },
  },
  render: function FixedHeightExample({ children: _children, ...args }) {
    const [showFullList, setShowFullList] = useState(false);

    return (
      <Drawer key={String(args.defaultOpen)} {...args}>
        <DrawerTrigger asChild><Button>Preview reading list</Button></DrawerTrigger>
        <DrawerContent>
          <DrawerHandle />
          <DrawerHeader>
            <DrawerTitle>Reading list</DrawerTitle>
            <DrawerDescription>Review the articles saved for your team.</DrawerDescription>
          </DrawerHeader>
          <section aria-label="Saved articles" tabIndex={0} className="min-h-0 flex-1 overflow-y-auto">
            {showFullList ? (
              <ol className="grid list-decimal gap-sm ps-lg">
                {Array.from({ length: 40 }, (_, index) => (
                  <li key={index}>Field notes, issue {index + 1}</li>
                ))}
              </ol>
            ) : (
              <p>Field notes, latest issue</p>
            )}
          </section>
          <DrawerFooter>
            <Button variant="outline" onClick={() => setShowFullList((shown) => !shown)}>
              {showFullList ? "Show short preview" : "Show all articles"}
            </Button>
            <DrawerClose asChild><Button>Close</Button></DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  },
};
