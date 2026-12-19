---
"@darthcharles/greda": minor
---

`IndexRail` now marks the section in view and jumps to it without extra code.
Point each `IndexRailItem` to a section `id`; the rail follows page scrolling or
a scrolling list. Taps and drags no longer change the URL or browser history.
Pressing Enter on a mark still follows its link.

Rails that set `active` or call `event.preventDefault()` in `onClick` keep their
current behavior. To keep a rail without an active mark, set `active={false}` on
every item.
