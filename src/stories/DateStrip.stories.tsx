import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DateStrip, DateStripItem } from "../index";

const meta = {
  title: "Components/Date Strip",
  component: DateStrip,
  tags: ["autodocs"],
  args: { locale: "en-US" },
  argTypes: {
    "aria-label": { description: "Accessible name for the radio group or navigation landmark." },
    mode: {
      description: "Select one date with radios, or navigate with buttons or links.",
      table: { defaultValue: { summary: "select" } },
      control: false,
    },
    locale: { description: "Locale for the visible and accessible date labels. Defaults to the browser locale." },
    value: { description: "Controlled ISO date in select mode. Requires onValueChange.", control: false },
    defaultValue: { description: "Initial ISO date for uncontrolled select mode.", control: false },
    onValueChange: { description: "Receives the selected ISO date when selection changes." },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Use DateStrip to choose a date or jump to dated sections. Name the strip and supply one DateStripItem for each ISO date. In select mode, supply defaultValue or both value and onValueChange. The date must match a cell for an initial selection. Use the arrow keys to change the selected date. In navigate mode, Tab moves through buttons or links and the consumer controls which item is current.",
      },
    },
  },
} satisfies Meta<typeof DateStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

const week = [
  "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
  "2026-12-10", "2026-12-11", "2026-12-12",
];
const today = "2026-12-09";

export const Default: Story = {
  args: {
    "aria-label": "Days of the week",
    defaultValue: "2026-12-08",
    children: week.map((date) => (
      <DateStripItem key={date} date={date} today={date === today} disabled={date === "2026-12-12"} />
    )),
  },
};

export const MutedPastDays: Story = {
  args: {
    "aria-label": "Days of the week",
    defaultValue: today,
    children: week.map((date) => (
      <DateStripItem key={date} date={date} today={date === today} muted={date < today} />
    )),
  },
  parameters: {
    docs: { description: { story: "Select an earlier, muted day. Today keeps its date announcement after selection moves." } },
  },
};

export const Markers: Story = {
  args: {
    "aria-label": "Days with appointments",
    defaultValue: today,
    children: week.map((date) => (
      <DateStripItem key={date} date={date} today={date === today} marker={date === "2026-12-10" ? "Appointment" : undefined} />
    )),
  },
  parameters: {
    docs: { description: { story: "A dot marks December 10. The marker text is included in the cell's accessible name." } },
  },
};

export const Navigate: Story = {
  args: { mode: "navigate", "aria-label": "Jump to a day" },
  parameters: {
    docs: { description: { story: "Activate a date to scroll to its section. Set current on the item that corresponds to the current section. Use asChild with a single anchor to navigate directly to a fragment." } },
  },
  render: function NavigateExample(args) {
    const id = useId();
    const [current, setCurrent] = useState(today);

    return (
      <div className="catalog-stack">
        <DateStrip {...args}>
          {week.map((date) => (
            <DateStripItem
              key={date}
              date={date}
              today={date === today}
              current={date === current}
              onClick={() => {
                setCurrent(date);
                document.getElementById(`${id}-${date}`)?.scrollIntoView({ block: "nearest" });
              }}
            />
          ))}
        </DateStrip>
        <div
          className="catalog-stack"
          role="region"
          aria-label="Dated sections"
          tabIndex={0}
          style={{ maxHeight: "12rem", overflowY: "auto" }}
        >
          {week.map((date) => (
            <section id={`${id}-${date}`} key={date} style={{ minHeight: "8rem" }}>
              <h3 className="comal-ui text-label">December {Number(date.slice(-2))}</h3>
              <p className="catalog-muted">Open studio hours</p>
            </section>
          ))}
        </div>
      </div>
    );
  },
};

export const Spanish: Story = {
  args: {
    "aria-label": "Days of the week",
    locale: "es",
    defaultValue: today,
    children: week.map((date) => <DateStripItem key={date} date={date} today={date === today} lang="es" />),
  },
  parameters: {
    docs: { description: { story: "The Spanish locale formats both the visible weekday and the full accessible date." } },
  },
};
