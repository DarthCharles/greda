import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Item, ItemContent, ItemGroup, ItemGroupHeader, ItemTitle } from "../index";

test("an Item rendered as a link keeps its role and title in its accessible name", () => {
  render(
    <Item asChild>
      <a href="#project">
        <ItemContent><ItemTitle>Project notes</ItemTitle></ItemContent>
      </a>
    </Item>
  );

  expect(screen.getByRole("link", { name: /Project notes/ })).toHaveAttribute("href", "#project");
});

test("an ItemGroup is named by its heading", () => {
  render(
    <ItemGroup>
      <ItemGroupHeader title="Fruit" level={2} />
    </ItemGroup>
  );

  const group = screen.getByRole("group", { name: "Fruit" });
  expect(group).toContainElement(screen.getByRole("heading", { level: 2, name: "Fruit" }));
});
