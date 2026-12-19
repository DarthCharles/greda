import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label, RadioGroup, RadioGroupItem } from "../index";

const meta = {
  title: "Components/Radio Group",
  component: RadioGroup,
  subcomponents: { RadioGroupItem },
  args: { disabled: false, required: false },
  argTypes: {
    asChild: {
      description: "Applies the group's props and ref to one child element. This example renders options directly inside the group.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
    value: {
      description: "Selected item value in controlled mode. Update it in onValueChange.",
      control: false,
    },
    defaultValue: {
      description: "Initially selected item value in uncontrolled mode. Each RadioGroupItem needs a unique value.",
      control: false,
    },
    onValueChange: {
      description: "Called with the selected item value when selection changes.",
    },
    name: {
      description: "Form field name. The selected item's value is submitted under this name.",
      control: "text",
    },
    required: {
      description: "Requires a selection for native form validation. Associate application errors with aria-invalid and aria-describedby.",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      description: "Disables every item. Disable the group while its form is loading; individual items also accept disabled.",
      table: { defaultValue: { summary: "false" } },
    },
    orientation: {
      description: "Restricts arrow-key navigation to the layout direction. Set the visual layout separately with className.",
      control: "select",
      options: ["horizontal", "vertical"],
    },
    loop: {
      description: "Wraps keyboard navigation from the last enabled item to the first and back.",
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Choose one option from a visible set. Give RadioGroup an aria-label or aria-labelledby and associate each item with a Label. Tab enters or leaves the group. Arrow keys move focus and selection, skipping disabled items, and Space selects the focused item. The selected radio uses the primary fill and unchecked radios use the theme's raised surface.",
      },
    },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { name: "delivery", defaultValue: "standard" },
  render: (args) => (
    <RadioGroup {...args} aria-label="Delivery method">
      <div className="catalog-row">
        <RadioGroupItem id="radio-group-delivery-standard" value="standard" />
        <Label htmlFor="radio-group-delivery-standard">Standard delivery</Label>
      </div>
      <div className="catalog-row">
        <RadioGroupItem id="radio-group-delivery-express" value="express" />
        <Label htmlFor="radio-group-delivery-express">Express delivery</Label>
      </div>
      <div className="catalog-row">
        <RadioGroupItem id="radio-group-delivery-pickup" value="pickup" disabled />
        <Label htmlFor="radio-group-delivery-pickup">Pickup (unavailable)</Label>
      </div>
    </RadioGroup>
  ),
};

export const Horizontal: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Set orientation to horizontal for Left/Right keyboard navigation and use className to arrange the options. The layout wraps when space is limited." } },
  },
  render: () => (
    <RadioGroup aria-label="View density" orientation="horizontal" defaultValue="comfortable" className="flex flex-wrap gap-md">
      <div className="catalog-row">
        <RadioGroupItem id="radio-group-density-comfortable" value="comfortable" />
        <Label htmlFor="radio-group-density-comfortable">Comfortable</Label>
      </div>
      <div className="catalog-row">
        <RadioGroupItem id="radio-group-density-compact" value="compact" />
        <Label htmlFor="radio-group-density-compact">Compact</Label>
      </div>
    </RadioGroup>
  ),
};

export const Disabled: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Set disabled on RadioGroup to prevent changes to every option while preserving the selection." } },
  },
  render: () => (
    <RadioGroup aria-label="Billing interval" defaultValue="monthly" disabled>
      <div className="catalog-row">
        <RadioGroupItem id="radio-group-billing-monthly" value="monthly" />
        <Label htmlFor="radio-group-billing-monthly">Monthly</Label>
      </div>
      <div className="catalog-row">
        <RadioGroupItem id="radio-group-billing-yearly" value="yearly" />
        <Label htmlFor="radio-group-billing-yearly">Yearly</Label>
      </div>
    </RadioGroup>
  ),
};

export const Invalid: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Use required for native form validation. For application errors, set aria-invalid and associate a visible message through aria-describedby on the group and affected items." } },
  },
  render: () => (
    <div className="catalog-field">
      <RadioGroup aria-label="Shipping address" name="address" required aria-invalid="true" aria-describedby="radio-group-address-error">
        <div className="catalog-row">
          <RadioGroupItem id="radio-group-address-home" value="home" aria-invalid="true" aria-describedby="radio-group-address-error" />
          <Label htmlFor="radio-group-address-home">Home</Label>
        </div>
        <div className="catalog-row">
          <RadioGroupItem id="radio-group-address-work" value="work" aria-invalid="true" aria-describedby="radio-group-address-error" />
          <Label htmlFor="radio-group-address-work">Work</Label>
        </div>
      </RadioGroup>
      <p id="radio-group-address-error" className="catalog-error">Choose a shipping address to continue.</p>
    </div>
  ),
};

export const Controlled: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: "Use value and onValueChange to keep selection in application state. Select a contact method to update the value shown below." } },
  },
  render: function ControlledExample() {
    const [value, setValue] = useState("email");
    return (
      <div className="catalog-stack">
        <RadioGroup aria-label="Contact method" value={value} onValueChange={setValue}>
          <div className="catalog-row">
            <RadioGroupItem id="radio-group-contact-email" value="email" />
            <Label htmlFor="radio-group-contact-email">Email</Label>
          </div>
          <div className="catalog-row">
            <RadioGroupItem id="radio-group-contact-phone" value="phone" />
            <Label htmlFor="radio-group-contact-phone">Phone</Label>
          </div>
        </RadioGroup>
        <p className="catalog-muted">Selected: {value}</p>
      </div>
    );
  },
};
