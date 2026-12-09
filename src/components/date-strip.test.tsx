import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, expectTypeOf, test, vi } from "vitest";

import { DateStrip, DateStripItem, type DateStripProps } from "../index";

const firstDate = "2026-12-09";
const secondDate = "2026-12-10";
const thirdDate = "2026-12-11";
const options = (
  <>
    <DateStripItem date={firstDate} today />
    <DateStripItem date={secondDate} />
    <DateStripItem date={thirdDate} />
  </>
);

test("select mode requires an initial date and a callback for controlled selection", () => {
  type Label = { "aria-label": string };
  expectTypeOf<Label>().not.toExtend<DateStripProps>();
  expectTypeOf<Label & { mode: "select" }>().not.toExtend<DateStripProps>();
  expectTypeOf<Label & { value: string }>().not.toExtend<DateStripProps>();
  expectTypeOf<Label & { defaultValue: string }>().toExtend<DateStripProps>();
  expectTypeOf<Label & { value: string; onValueChange: (value: string) => void }>()
    .toExtend<DateStripProps>();
  expectTypeOf<Label & { mode: "navigate" }>().toExtend<DateStripProps>();
});

test("only the default date starts selected and radio selection follows clicks and arrows", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  render(
    <DateStrip aria-label="Days of the week" locale="en-US" defaultValue={firstDate} onValueChange={onValueChange}>
      {options}
    </DateStrip>
  );
  const [first, second, third] = screen.getAllByRole("radio");

  expect(first).toBeChecked();
  expect(second).not.toBeChecked();
  expect(third).not.toBeChecked();

  await user.click(second);
  expect(second).toBeChecked();
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith(secondDate);

  await user.click(second);
  expect(second).toBeChecked();
  expect(onValueChange).toHaveBeenCalledTimes(1);

  await user.keyboard("[ArrowRight>]");
  try {
    await waitFor(() => expect(third).toBeChecked());
    expect(third).toHaveFocus();
    expect(second).not.toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith(thirdDate);
  } finally {
    await user.keyboard("[/ArrowRight]");
  }
});

test("controlled selection follows the date prop and today is announced independently", () => {
  const onValueChange = vi.fn();
  const { rerender } = render(
    <DateStrip aria-label="Days of the week" value={firstDate} onValueChange={onValueChange}>
      {options}
    </DateStrip>
  );
  const [first, second] = screen.getAllByRole("radio");
  expect(first).toBeChecked();
  expect(second).not.toBeChecked();

  rerender(
    <DateStrip aria-label="Days of the week" value={secondDate} onValueChange={onValueChange}>
      {options}
    </DateStrip>
  );
  expect(first).not.toBeChecked();
  expect(second).toBeChecked();
  expect(first).toHaveAttribute("aria-current", "date");
});

test.each([
  ["en-US", "Wednesday, December 9"],
  ["es", new Intl.DateTimeFormat("es", { weekday: "long", month: "long", day: "numeric" }).format(new Date(2026, 11, 9))],
])("formats the accessible name and local day numeral for %s", (locale, name) => {
  render(
    <DateStrip aria-label="Days of the week" locale={locale} defaultValue={firstDate}>
      <DateStripItem date={firstDate} />
    </DateStrip>
  );
  expect(screen.getByRole("radio", { name })).toHaveTextContent(/9$/);
});
