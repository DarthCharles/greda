import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../index";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  args: { orientation: "horizontal", activationMode: "automatic" },
  argTypes: {
    value: {
      description: "Selected tab in controlled mode. Update it in onValueChange.",
      control: false,
    },
    defaultValue: {
      description: "Initially selected tab in uncontrolled mode.",
      control: false,
    },
    onValueChange: { description: "Called with the tab's value when selection changes." },
    orientation: {
      description: "Sets which arrow keys move between tabs. Use vertical for Up and Down.",
      control: "select",
      options: ["horizontal", "vertical"],
      table: { defaultValue: { summary: "horizontal" } },
    },
    activationMode: {
      description: "Automatic selects a tab when it receives focus. Use manual for panels that are expensive to show, so Enter or Space selects the focused tab.",
      control: "select",
      options: ["automatic", "manual"],
      table: { defaultValue: { summary: "automatic" } },
    },
    asChild: {
      description: "Applies the root's props and ref to one child element.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          `Use Tabs to switch between related panels in the same place. Give TabsList an accessible name, and match each TabsTrigger value to a TabsContent value.

Use the arrow keys to move between tabs, and Home or End to reach the first or last enabled tab. Disabled tabs are skipped. Show loading and error content inside the panel it belongs to.`,
      },
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { defaultValue: "overview" },
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Workspace sections">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings" disabled>
          Settings
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Your workspace overview.</TabsContent>
      <TabsContent value="activity">Recent activity appears here.</TabsContent>
    </Tabs>
  ),
};

export const Vertical: Story = {
  args: { defaultValue: "one", orientation: "vertical" },
  parameters: {
    docs: { description: { story: "Set orientation to vertical and use the Up and Down arrow keys to move between tabs." } },
  },
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Sections">
        <TabsTrigger value="one">First</TabsTrigger>
        <TabsTrigger value="two">Second</TabsTrigger>
      </TabsList>
      <TabsContent value="one">First panel</TabsContent>
      <TabsContent value="two">Second panel</TabsContent>
    </Tabs>
  ),
};

export const Controlled: Story = {
  parameters: {
    docs: { description: { story: "Use value and onValueChange to keep the selected tab in your application. Change tabs to update the status." } },
  },
  render: function ControlledExample(args) {
    const [value, setValue] = useState("overview");

    return (
      <div className="catalog-stack">
        <Tabs {...args} value={value} onValueChange={setValue}>
          <TabsList aria-label="Workspace sections">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">Your workspace overview.</TabsContent>
          <TabsContent value="activity">Recent activity appears here.</TabsContent>
        </Tabs>
        <p role="status" className="catalog-muted">Selected: {value}</p>
      </div>
    );
  },
};
