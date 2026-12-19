import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardContent, CardHeader, DateStrip, DateStripItem, Item, ItemSeparator, ItemTitle } from "../index";

const meta = {
  title: "Components/Date Strip",
  component: DateStrip,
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
          "Use DateStrip to choose a date or jump to dated sections. Name the strip and supply one DateStripItem for each ISO date. In select mode, supply a matching initial date and use the arrow keys to change selection. In navigate mode, Tab moves through buttons or links.",
      },
    },
  },
} satisfies Meta<typeof DateStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

const today = "2026-12-09";
const week = [
  "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10",
  "2026-12-11", "2026-12-12", "2026-12-13",
].map((date) => ({ date, today: date === today, muted: date < today }));

export const Default: Story = {
  args: {
    "aria-label": "Days of the week",
    defaultValue: today,
    children: week.map((day) => (
      <DateStripItem key={day.date} {...day} disabled={day.date === "2026-12-13"} />
    )),
  },
};

export const Controlled: Story = {
  args: { "aria-label": "Days of the week", defaultValue: today },
  parameters: {
    docs: { description: { story: "Use value and onValueChange to keep the selected date in your application. Select a day to update the status." } },
  },
  render: function ControlledExample({ locale }) {
    const [date, setDate] = useState(today);

    return (
      <div className="catalog-stack">
        <DateStrip aria-label="Days of the week" locale={locale} value={date} onValueChange={setDate}>
          {week.map((day) => <DateStripItem key={day.date} {...day} />)}
        </DateStrip>
        <p role="status" className="catalog-muted">Selected: {date}</p>
      </div>
    );
  },
};

export const MutedPastDays: Story = {
  args: {
    "aria-label": "Days of the week",
    defaultValue: "2026-12-10",
    children: week.map((day) => (
      <DateStripItem key={day.date} {...day} />
    )),
  },
  parameters: {
    docs: { description: { story: "Select an earlier, muted day. The outlined cell marks today and keeps its date announcement as selection moves." } },
  },
};

export const Markers: Story = {
  args: {
    "aria-label": "Days of the week",
    defaultValue: today,
    children: week.map((day) => (
      <DateStripItem key={day.date} {...day} marker={day.date === "2026-12-10" ? "Has entries" : undefined} />
    )),
  },
  parameters: {
    docs: { description: { story: "A dot marks December 10. The marker text is part of the cell's accessible name. Use the date-strip-marker data slot to style the dot, or date-strip-item, date-strip-weekday, and date-strip-day to style the other parts." } },
  },
};

const cardTitle = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });
const cardRows = ["First entry", "Second entry", "Third entry"];

export const Navigate: Story = {
  args: { mode: "navigate", "aria-label": "Jump to a day" },
  parameters: {
    docs: { description: { story: "Activate a date to scroll to its card. The strip stays pinned as you scroll, and the current date follows the card in view. Use asChild with a single anchor to navigate directly to a fragment." } },
  },
  render: function NavigateExample(args) {
    const scrollerRef = useRef<HTMLDivElement>(null);
    const stripRef = useRef<HTMLElement>(null);
    const cards = useRef(new Map<string, HTMLElement>());
    const [current, setCurrent] = useState(week[0].date);

    return (
      <div
        ref={scrollerRef}
        role="region"
        aria-label="Dated sections"
        tabIndex={0}
        style={{ height: "calc(100dvh - 2 * var(--space-md))", maxWidth: "36rem", overflowY: "auto" }}
        onScroll={() => {
          const stripBottom = stripRef.current?.getBoundingClientRect().bottom;
          if (stripBottom === undefined) return;

          const visible = week.find(({ date }) =>
            (cards.current.get(date)?.getBoundingClientRect().bottom ?? 0) > stripBottom + 1
          );
          if (visible) setCurrent(visible.date);
        }}
      >
        <DateStrip {...args} ref={stripRef} style={{ position: "sticky", top: 0, zIndex: 1 }}>
          {week.map((day) => (
            <DateStripItem
              key={day.date}
              {...day}
              current={day.date === current}
              onClick={() => {
                const strip = stripRef.current;
                const card = cards.current.get(day.date);
                if (!strip || !card) return;

                scrollerRef.current?.scrollBy({
                  top: card.getBoundingClientRect().top - strip.getBoundingClientRect().bottom,
                });
              }}
            />
          ))}
        </DateStrip>
        {week.map(({ date }, index) => (
          <section
            key={date}
            ref={(element) => {
              if (element) cards.current.set(date, element);
              else cards.current.delete(date);
            }}
            style={{ paddingTop: "var(--space-sm)", minHeight: index === week.length - 1 ? "100%" : undefined }}
          >
            <Card className={date === current ? "border-action" : "border-secondary"}>
              <CardHeader className="p-md pb-xs">
                <h3 className="comal-ui comal-heading text-lg font-semibold leading-none">
                  {cardTitle.format(new Date(2026, 11, Number(date.slice(-2))))}
                </h3>
              </CardHeader>
              <CardContent className="px-md pb-sm">
                {cardRows.map((row, rowIndex) => (
                  <div key={row}>
                    {rowIndex > 0 && <ItemSeparator />}
                    <Item size="sm" className="px-0 py-xs">
                      <ItemTitle>{row}</ItemTitle>
                    </Item>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        ))}
      </div>
    );
  },
};
