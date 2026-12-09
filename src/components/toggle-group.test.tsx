import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { ToggleGroup, ToggleGroupItem } from "../index";

test("single selection presses only one item at a time", async () => {
  const user = userEvent.setup();
  render(
    <ToggleGroup type="single" aria-label="Alignment" defaultValue="left">
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
  );

  const left = screen.getByRole("radio", { name: "Left" });
  const right = screen.getByRole("radio", { name: "Right" });
  expect(left).toBeChecked();
  await user.click(right);
  expect(right).toBeChecked();
  expect(left).not.toBeChecked();
});

test("multiple selection keeps several items pressed", async () => {
  const user = userEvent.setup();
  render(
    <ToggleGroup type="multiple" aria-label="Formatting" defaultValue={["bold"]}>
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
    </ToggleGroup>
  );

  await user.click(screen.getByRole("button", { name: "Italic" }));
  expect(screen.getByRole("button", { name: "Bold", pressed: true })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Italic", pressed: true })).toBeInTheDocument();
});

test("ArrowRight skips a disabled item and Space toggles the focused item", async () => {
  const user = userEvent.setup();
  render(
    <ToggleGroup type="multiple" aria-label="Formatting">
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic" disabled>Italic</ToggleGroupItem>
      <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
    </ToggleGroup>
  );

  await user.tab();
  expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Underline", pressed: false })).toHaveFocus();
  await user.keyboard(" ");
  expect(screen.getByRole("button", { name: "Underline", pressed: true })).toHaveFocus();
});
