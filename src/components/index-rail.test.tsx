import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { IndexRail, IndexRailItem } from "../index";

test("links to groups and names abbreviated links from their labels", () => {
  render(
    <IndexRail aria-label="Jump to letter">
      <IndexRailItem href="#group-a" active>A</IndexRailItem>
      <IndexRailItem href="#group-b" disabled>B</IndexRailItem>
      <IndexRailItem href="#group-c" label="Group C">C</IndexRailItem>
    </IndexRail>
  );

  const first = screen.getByRole("link", { name: "A" });
  const third = screen.getByRole("link", { name: "Group C" });
  expect(first).toHaveAttribute("href", "#group-a");
  expect(first).toHaveAttribute("aria-current", "location");
  expect(third).toHaveAttribute("href", "#group-c");
  expect(third).not.toHaveAttribute("aria-current");
  expect(screen.getByText("B")).toBeVisible();
  expect(screen.queryByRole("link", { name: "B" })).not.toBeInTheDocument();
});

test("Enter activates a focused rail link once", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn((event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault());
  render(
    <IndexRail aria-label="Jump to letter">
      <IndexRailItem href="#group-a" onClick={onClick}>A</IndexRailItem>
    </IndexRail>
  );

  await user.tab();
  expect(screen.getByRole("link", { name: "A" })).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(onClick).toHaveBeenCalledTimes(1);
});
