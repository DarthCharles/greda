import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "../index";

const meta = {
  title: "Components/Toast",
  component: Toast,
  args: { variant: "default", type: "foreground" },
  argTypes: {
    variant: {
      description: "Use destructive when an action failed.",
      control: "select",
      options: ["default", "destructive"],
      table: { defaultValue: { summary: "default" } },
    },
    type: {
      description: "Use foreground for feedback on something the user just did, and background for other updates. Screen readers announce foreground toasts sooner.",
      control: "select",
      options: ["foreground", "background"],
      table: { defaultValue: { summary: "foreground" } },
    },
    duration: {
      description: "Milliseconds before the toast dismisses itself. Overrides the value on ToastProvider.",
      control: "number",
      table: { defaultValue: { summary: "5000" } },
    },
    open: {
      description: "Controlled visibility. Update it in onOpenChange.",
      control: false,
    },
    defaultOpen: {
      description: "Initial visibility in uncontrolled mode.",
      control: false,
      table: { defaultValue: { summary: "true" } },
    },
    onOpenChange: { description: "Called with the next visibility state when the toast opens or dismisses." },
    asChild: {
      description: "Applies the toast's props and ref to one child element.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          `Use Toast for brief feedback that does not need a response. Place it inside ToastProvider with one ToastViewport, and compose ToastTitle, ToastDescription, ToastAction, and ToastClose. Keep critical errors inline, next to the content they affect.

Press F8 to focus notifications, Tab to reach their actions, and Escape to dismiss. Set --toast-width to change the width.`,
      },
    },
  },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

type ToastExample = {
  label: string;
  variant?: ComponentProps<typeof Toast>["variant"];
  title?: string;
  description?: string;
  action?: string;
  altText?: string;
  actionFirst?: boolean;
  actionClassName?: string;
  wrapped?: boolean;
};

const saved: ToastExample = {
  label: "Save changes",
  title: "Changes saved",
  description: "Your workspace is up to date.",
  action: "Undo",
  altText: "Undo the last change",
};

const failed: ToastExample = {
  label: "Save changes",
  title: "Changes could not be saved",
  description: "Your edits are still available.",
  action: "Retry",
  altText: "Retry saving changes",
};

const compositions: ToastExample[] = [
  { ...saved, label: "Wrapped title and description", wrapped: true },
  { ...saved, label: "Title and action", description: undefined, actionFirst: true },
  { ...saved, label: "Title and description", action: undefined },
  { label: "Title only", title: saved.title },
  { ...saved, label: "Description and action", title: undefined },
  {
    label: "Long content",
    title: "The latest changes to your workspace are ready to share",
    description: "Review the updated permissions before inviting the rest of your project team.",
    action: "Review workspace permissions",
  },
  { ...saved, label: "Custom action placement", actionClassName: "row-start-3" },
];

function NotificationExample({
  examples,
  ...props
}: ComponentProps<typeof Toast> & { examples: ToastExample[] }) {
  const [open, setOpen] = useState(false);
  const [example, setExample] = useState(examples[0]);
  const text = (
    <>
      {example.title && <ToastTitle>{example.title}</ToastTitle>}
      {example.description && <ToastDescription>{example.description}</ToastDescription>}
    </>
  );
  const message = example.wrapped ? <div>{text}</div> : text;
  const action = example.action && (
    <ToastAction
      altText={example.altText ?? example.action}
      className={example.actionClassName}
      onClick={() => setOpen(false)}
    >
      {example.action}
    </ToastAction>
  );
  return (
    <ToastProvider>
      <div className="catalog-row">
        {examples.map((preview) => (
          <Button key={preview.label} onClick={() => {
            setExample(preview);
            setOpen(true);
          }}>
            {preview.label}
          </Button>
        ))}
      </div>
      <Toast {...props} variant={example.variant ?? props.variant} open={open} onOpenChange={setOpen}>
        {example.actionFirst && action}
        {message}
        {!example.actionFirst && action}
        <ToastClose />
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}

export const Default: Story = {
  render: (args) => <NotificationExample {...args} examples={[saved]} />,
};

export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Open each notification to compare the variants. Use destructive when an action failed." } },
  },
  render: (args) => (
    <NotificationExample
      {...args}
      examples={[
        { ...saved, label: "Default", variant: "default" },
        { ...failed, label: "Destructive", variant: "destructive" },
      ]}
    />
  ),
};

export const Destructive: Story = {
  args: { variant: "destructive" },
  parameters: {
    docs: { description: { story: "Open the notification and move keyboard focus to Retry to see the focus ring against the destructive background." } },
  },
  render: (args) => <NotificationExample {...args} examples={[failed]} />,
};

export const Compositions: Story = {
  parameters: {
    docs: { description: { story: "Compare wrapped text, optional title and description, and a long action label at narrow widths." } },
  },
  render: (args) => <NotificationExample {...args} examples={compositions} />,
};
