import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Toast,
  ToastProvider,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
  ToastViewport,
  Button,
} from "../index";

const meta = {
  title: "Components/Toast",
  component: Toast,
  parameters: {
    docs: {
      description: {
        component:
          "Use Toast for transient feedback. Provide ToastProvider and one ToastViewport. When the toast has a title and description, the action sits beside the description below the title. F8 focuses notifications, Tab reaches actions, and Escape dismisses. Use type=foreground only for user-initiated feedback. Keep critical errors inline. Use --toast-width for size.",
      },
    },
  },
} satisfies Meta<typeof Toast>;
export default meta;
type Story = StoryObj<typeof meta>;
type ToastExample = {
  label: string;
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

function Example({
  destructive = false,
  examples = [destructive ? failed : saved],
}: {
  destructive?: boolean;
  examples?: ToastExample[];
}) {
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
      <Toast open={open} onOpenChange={setOpen} variant={destructive ? "destructive" : "default"}>
        {example.actionFirst && action}
        {message}
        {!example.actionFirst && action}
        <ToastClose />
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}
export const Default: Story = { render: () => <Example /> };

export const Destructive: Story = {
  parameters: {
    docs: { description: { story: "Open the notification and move keyboard focus to Retry to see the focus ring against the destructive background." } },
  },
  render: () => <Example destructive />,
};

export const Compositions: Story = {
  parameters: {
    docs: { description: { story: "Compare wrapped text, optional title and description, and a long action label at narrow widths." } },
  },
  render: () => <Example examples={compositions} />,
};
