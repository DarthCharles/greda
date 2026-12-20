import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Label,
} from "../index";

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  args: { disabled: false, required: false },
  argTypes: {
    checked: {
      description: "Controlled state: true, false, or indeterminate. Update it in onCheckedChange.",
      control: false,
    },
    defaultChecked: {
      description: "Initial state in uncontrolled mode.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
    onCheckedChange: { description: "Called with the next state when the checkbox is toggled." },
    name: {
      description: "Form field name. The value is submitted under this name when checked.",
      control: "text",
    },
    required: {
      description: "Requires the checkbox to be checked for native form validation.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      description: "Prevents changes. Use it while the containing form is loading.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    asChild: {
      description: "Applies the checkbox's props and ref to one child element.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Use Checkbox for an independent choice, or for a parent choice that can be partially selected. Associate a Label through htmlFor. Press Space to toggle a focused checkbox.",
      },
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="catalog-row">
      <Checkbox {...args} id="checkbox-default" />
      <Label htmlFor="checkbox-default">Accept the terms</Label>
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  parameters: {
    docs: { description: { story: "A disabled checkbox cannot be focused or toggled." } },
  },
  render: (args) => (
    <div className="catalog-row">
      <Checkbox {...args} id="checkbox-disabled" />
      <Label htmlFor="checkbox-disabled">Unavailable</Label>
    </div>
  ),
};

export const Invalid: Story = {
  args: { "aria-invalid": true },
  parameters: {
    docs: { description: { story: "Set aria-invalid on the checkbox and point aria-describedby to a visible message." } },
  },
  render: (args) => (
    <div className="catalog-field">
      <div className="catalog-row">
        <Checkbox {...args} id="checkbox-invalid" aria-describedby="checkbox-error" />
        <Label htmlFor="checkbox-invalid">Accept the terms</Label>
      </div>
      <p id="checkbox-error" className="catalog-error">
        Accept the terms to continue.
      </p>
    </div>
  ),
};

export const Controlled: Story = {
  parameters: {
    docs: { description: { story: "Use checked and onCheckedChange to keep the state in your application. Toggle the checkbox to update the status." } },
  },
  render: function ControlledExample(args) {
    const [checked, setChecked] = useState<ComponentProps<typeof Checkbox>["checked"]>(false);

    return (
      <div className="catalog-stack">
        <div className="catalog-row">
          <Checkbox {...args} id="checkbox-controlled" checked={checked} onCheckedChange={setChecked} />
          <Label htmlFor="checkbox-controlled">Accept the terms</Label>
        </div>
        <p role="status" className="catalog-muted">{checked ? "Accepted" : "Not accepted"}</p>
      </div>
    );
  },
};

export const Checked: Story = {
  args: { defaultChecked: true },
  parameters: {
    docs: { description: { story: "Set defaultChecked to start checked and let the checkbox manage its own state." } },
  },
  render: (args) => (
    <div className="catalog-row">
      <Checkbox {...args} id="checkbox-checked" />
      <Label htmlFor="checkbox-checked">Subscribed</Label>
    </div>
  ),
};

export const Indeterminate: Story = {
  args: { checked: "indeterminate" },
  parameters: {
    docs: { description: { story: "Set checked to indeterminate when only some of the related choices are selected. This example is controlled, so its state stays fixed." } },
  },
  render: (args) => (
    <div className="catalog-row">
      <Checkbox {...args} id="checkbox-indeterminate" />
      <Label htmlFor="checkbox-indeterminate">Select all</Label>
    </div>
  ),
};

export const InsideContainers: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Open the dialog to compare the indeterminate icon inside a card and a portaled container." } },
  },
  render: () => (
    <div className="catalog-stack">
      <Card>
        <CardHeader>
          <CardTitle>Card</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="catalog-row">
            <Checkbox id="checkbox-card" checked="indeterminate" />
            <Label htmlFor="checkbox-card">Partially selected in card</Label>
          </div>
        </CardContent>
      </Card>
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open checkbox dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Mixed selection</DialogTitle>
          <DialogDescription>
            The indeterminate icon is preserved inside themed component
            containers.
          </DialogDescription>
          <div className="catalog-row">
            <Checkbox id="checkbox-dialog" checked="indeterminate" />
            <Label htmlFor="checkbox-dialog">Partially selected in dialog</Label>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  ),
};
