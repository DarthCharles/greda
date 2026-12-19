import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxInput,
  type ComboboxOption,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  Label,
} from "../index";

const materials: ComboboxOption[] = [
  { value: "clay", label: "Clay", keywords: ["ceramic", "pottery"] },
  { value: "linen", label: "Linen" },
  { value: "oak", label: "Oak", disabled: true },
  { value: "paper", label: "Paper" },
];

const meta = {
  title: "Components/Combobox",
  component: Combobox,
  args: { options: materials, loading: false, disabled: false, children: undefined },
  argTypes: {
    children: {
      description: "ComboboxInput and ComboboxContent.",
      control: false,
    },
    options: {
      description: "Available options. Each needs a unique value and a label.",
      control: "object",
    },
    value: {
      description: "Selected option in controlled mode, or null for no selection. Update it in onValueChange.",
      control: false,
    },
    defaultValue: {
      description: "Initially selected option in uncontrolled mode.",
      control: false,
    },
    onValueChange: { description: "Called with the selected option, or null when the selection is cleared." },
    inputValue: {
      description: "Search text in controlled mode. Update it in onInputValueChange.",
      control: false,
    },
    defaultInputValue: {
      description: "Initial search text in uncontrolled mode.",
      control: false,
    },
    onInputValueChange: { description: "Called with the search text as it changes." },
    open: {
      description: "Controlled open state. Update it in onOpenChange.",
      control: false,
    },
    defaultOpen: {
      description: "Initial open state in uncontrolled mode.",
      control: false,
      table: { defaultValue: { summary: "false" } },
    },
    onOpenChange: { description: "Called when the list requests an open state change." },
    filter: {
      description: "Custom match function. Set to false to show remote results in the order supplied.",
      control: false,
    },
    loading: {
      description: "Shows the loading message and hides current results. Set it as soon as the query changes.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    error: {
      description: "Message shown in place of results when a search fails.",
      control: "text",
    },
    disabled: {
      description: "Disables the input and omits the selected value from form submission.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    name: {
      description: "Form field name. The selected option's value is submitted under this name.",
      control: "text",
    },
    form: {
      description: "The id of the form that owns the field, when it is rendered outside that form.",
      control: false,
    },
    onCreate: {
      description: "Creates an option from the query and returns it directly or through a promise. Omit it to allow selection only.",
      control: false,
    },
    isValidNewOption: {
      description: "Adds a rule for when creation is offered. The server must still enforce uniqueness.",
      control: false,
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          `Use Combobox to search a list and choose one option. Compose ComboboxInput and ComboboxContent, and associate a visible Label with the input. It supports local filtering, remote results, and optional creation. See the [usage guide](?path=/docs/components-combobox--usage-guide) for composition, state, and data handling.

Type to filter, use the arrow keys to highlight an option, and press Enter to select it. Escape cancels the search, and Tab moves to the next control. Focus stays on the input.`,
      },
    },
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { name: "material" },
  parameters: {
    docs: {
      description: {
        story: "Local filtering matches labels and search keywords without case sensitivity. Oak is disabled and skipped during keyboard navigation. After selecting a material, reopen the list and move the highlight to another option to see where the check stays. Customize emptyText to suggest another search when no options match.",
      },
    },
  },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="combobox-material">Material</Label>
      <Combobox {...args}>
        <ComboboxInput id="combobox-material" placeholder="Choose a material" />
        <ComboboxContent emptyText="No matches. Try a different search." />
      </Combobox>
      <Button variant="outline">Continue</Button>
    </div>
  ),
};

export const Disabled: Story = {
  args: { defaultValue: materials[0], disabled: true },
  parameters: {
    docs: {
      description: {
        story: "Set disabled on Combobox to disable the input and omit the selected value from form submission.",
      },
    },
  },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="combobox-disabled">Material</Label>
      <Combobox {...args}>
        <ComboboxInput id="combobox-disabled" />
        <ComboboxContent />
      </Combobox>
    </div>
  ),
};

export const Invalid: Story = {
  parameters: {
    docs: {
      description: {
        story: "Put required, aria-invalid, and aria-describedby on ComboboxInput. Required fields reject uncommitted search text; associate application validation errors with the input.",
      },
    },
  },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="combobox-invalid">Material</Label>
      <Combobox {...args}>
        <ComboboxInput id="combobox-invalid" placeholder="Choose a material" required
          aria-invalid="true" aria-describedby="combobox-validation" />
        <ComboboxContent />
      </Combobox>
      <p id="combobox-validation" className="catalog-error">Select a material before continuing.</p>
    </div>
  ),
};

export const Loading: Story = {
  args: { loading: true },
  parameters: {
    docs: { description: { story: "Open the list to see the loading message. Set loading as soon as the query changes; current results stay hidden until it is false." } },
  },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="combobox-loading">Material</Label>
      <Combobox {...args}>
        <ComboboxInput id="combobox-loading" placeholder="Choose a material" />
        <ComboboxContent />
      </Combobox>
    </div>
  ),
};

export const Controlled: Story = {
  parameters: {
    docs: { description: { story: "Use value and onValueChange to keep the selected option in your application. Choose a material to update the status." } },
  },
  render: function ControlledExample(args) {
    const [material, setMaterial] = useState<ComboboxOption | null>(null);

    return (
      <div className="catalog-field">
        <Label htmlFor="combobox-controlled">Material</Label>
        <Combobox {...args} value={material} onValueChange={setMaterial}>
          <ComboboxInput id="combobox-controlled" placeholder="Choose a material" />
          <ComboboxContent />
        </Combobox>
        <p role="status" className="catalog-muted">Selected: {material?.label ?? "none"}</p>
      </div>
    );
  },
};

export const Creatable: Story = {
  parameters: {
    docs: {
      description: {
        story: "Supply onCreate to offer creation for a nonempty query without a known exact label match. Return the new option directly or through a promise; success selects it.",
      },
    },
  },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="combobox-creatable">Material</Label>
      <Combobox {...args} onCreate={(label) => ({ value: crypto.randomUUID(), label })}>
        <ComboboxInput id="combobox-creatable" placeholder="Choose or create a material" />
        <ComboboxContent />
      </Combobox>
    </div>
  ),
};

export const CreationError: Story = {
  parameters: {
    docs: {
      description: {
        story: "Create “reserved” to simulate a rejected request. Pending creation prevents edits and repeated submissions. Failure preserves the query for retry; customize the small destructive message with createErrorText on ComboboxContent.",
      },
    },
  },
  render: (args) => (
    <div className="catalog-field">
      <Label htmlFor="combobox-create-error">Material</Label>
      <Combobox {...args} onCreate={async (label) => {
        await new Promise((resolve) => setTimeout(resolve, 400));
        if (label.toLowerCase() === "reserved") throw new Error("This name is reserved.");
        return { value: crypto.randomUUID(), label };
      }}>
        <ComboboxInput id="combobox-create-error" aria-describedby="combobox-create-hint" placeholder="Choose or create" />
        <ComboboxContent createErrorText="This name is reserved. Choose another name." />
      </Combobox>
      <p id="combobox-create-hint" className="catalog-muted" style={{ fontSize: "var(--font-size-sm)", margin: 0 }}>Try creating “reserved” to see an error.</p>
    </div>
  ),
};

export const InsideDialog: Story = {
  parameters: {
    docs: {
      description: {
        story: "Selection keeps focus on the input. Escape closes the combobox popup before closing the containing dialog.",
      },
    },
  },
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild><Button>Edit material</Button></DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>Edit material</DialogTitle>
        <Label htmlFor="combobox-dialog">Material</Label>
        <Combobox {...args}>
          <ComboboxInput id="combobox-dialog" placeholder="Choose a material" />
          <ComboboxContent />
        </Combobox>
      </DialogContent>
    </Dialog>
  ),
};

function NativeBackdropDebugExample() {
  const [backdrop, setBackdrop] = useState("native");
  const backdropId = useId();
  const nativeBackdrop = backdrop === "automatic" ? undefined : backdrop === "native";

  return (
    <div className="catalog-stack">
      <p className="catalog-muted">
        Open either panel, type “pa” in the Material field, and select Paper.
        Close the panel to switch backdrop modes and try again.
      </p>
      <div className="catalog-row">
        <Label htmlFor={backdropId}>Backdrop mode</Label>
        <select id={backdropId} value={backdrop} onChange={(event) => setBackdrop(event.target.value)}>
          <option value="automatic">Automatic</option>
          <option value="native">Native</option>
          <option value="fixed">Fixed</option>
        </select>
      </div>
      <div className="catalog-row">
        <DebugModal kind="Dialog" nativeBackdrop={nativeBackdrop} />
        <DebugModal kind="Drawer" nativeBackdrop={nativeBackdrop} />
      </div>
    </div>
  );
}

function DebugModal({ kind, nativeBackdrop }: {
  kind: "Dialog" | "Drawer";
  nativeBackdrop?: boolean;
}) {
  const inputId = useId();
  const [Root, Trigger, Content, Title] = kind === "Dialog"
    ? [Dialog, DialogTrigger, DialogContent, DialogTitle]
    : [Drawer, DrawerTrigger, DrawerContent, DrawerTitle];

  return (
    <Root>
      <Trigger asChild><Button variant="outline">Open {kind.toLowerCase()}</Button></Trigger>
      <Content nativeBackdrop={nativeBackdrop} aria-describedby={undefined}>
        <Title>Edit material in {kind.toLowerCase()}</Title>
        <div className="catalog-field">
          <Label htmlFor={inputId}>Material</Label>
          <Combobox options={materials}>
            <ComboboxInput id={inputId} placeholder="Choose a material" />
            <ComboboxContent />
          </Combobox>
        </div>
        {kind === "Drawer" && <DrawerClose asChild><Button variant="outline">Close</Button></DrawerClose>}
      </Content>
    </Root>
  );
}

export const NativeBackdropDebug: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: "Compare automatic, native, and fixed backdrops for a nested combobox. In native mode, the options portal into the dialog and stay clickable.",
      },
    },
  },
  render: () => <NativeBackdropDebugExample />,
};
