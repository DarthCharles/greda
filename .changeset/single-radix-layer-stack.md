---
"@darthcharles/greda": patch
---

Resolve every Radix dependency to one copy of Radix's shared internals. Greda
5.6.1 installed two versions of `@radix-ui/react-dismissable-layer` (and of
focus scope, portal, presence, and others): DropdownMenu used one copy and
Dialog, Drawer, Popover, Select, Toast, and Tooltip the other. A DropdownMenu
opened inside a Dialog or Drawer did not see the overlay's layer, so Escape
closed both. Escape now closes only the menu and returns focus to its trigger;
a second Escape closes the overlay. The Radix dependency ranges
now start at a single, matching release set; props and exports are unchanged.
Remove any `onEscapeKeyDown` workaround added to keep an overlay open while a
nested menu closes.
