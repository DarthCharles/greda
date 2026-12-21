import { useState, type ComponentType, type ReactNode } from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../index";

it("opens from the keyboard, moves focus between items, and restores focus on Escape", async () => {
  const user = userEvent.setup();
  render(
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button>More actions</Button></DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const trigger = screen.getByRole("button", { name: "More actions" });
  await user.tab();
  expect(trigger).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(screen.getByRole("menu", { name: "More actions" })).toBeVisible();
  await waitFor(() => expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus());
  await user.keyboard("{ArrowDown}");
  await waitFor(() => expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus());
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("calls onSelect when an item is chosen", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(
    <DropdownMenu>
      <DropdownMenuTrigger>More actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={onSelect}>Rename</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  await user.click(screen.getByRole("button", { name: "More actions" }));
  await user.click(screen.getByRole("menuitem", { name: "Rename" }));
  expect(onSelect).toHaveBeenCalledTimes(1);
});

type OverlayProps = { children: (container: HTMLDivElement | null) => ReactNode };

function DrawerOverlay({ children }: OverlayProps) {
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  return (
    <Drawer defaultOpen>
      <DrawerContent ref={setContent}>
        <DrawerTitle>Edit ingredient</DrawerTitle>
        <DrawerDescription>Change the quantity.</DrawerDescription>
        {children(content)}
      </DrawerContent>
    </Drawer>
  );
}

function DialogOverlay({ children }: OverlayProps) {
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  return (
    <Dialog defaultOpen>
      <DialogContent ref={setContent}>
        <DialogTitle>Edit ingredient</DialogTitle>
        <DialogDescription>Change the quantity.</DialogDescription>
        {children(content)}
      </DialogContent>
    </Dialog>
  );
}

it.each<[string, ComponentType<OverlayProps>]>([
  ["Drawer", DrawerOverlay],
  ["Dialog", DialogOverlay],
])("closes only the menu on Escape inside a %s, then the overlay on a second Escape", async (_, Overlay) => {
  const user = userEvent.setup();
  render(
    <Overlay>
      {(container) => (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild><Button>More actions</Button></DropdownMenuTrigger>
          <DropdownMenuContent container={container}>
            <DropdownMenuItem>Remove</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </Overlay>
  );

  const overlay = screen.getByRole("dialog", { name: "Edit ingredient" });
  const trigger = screen.getByRole("button", { name: "More actions" });
  act(() => trigger.focus());
  await user.keyboard("{Enter}");
  await waitFor(() => expect(screen.getByRole("menuitem", { name: "Remove" })).toHaveFocus());

  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  expect(overlay).toBeInTheDocument();
  await waitFor(() => expect(trigger).toHaveFocus());

  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});
