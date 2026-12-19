---
"@darthcharles/greda": patch
---

`Input`, `Textarea`, and `ComboboxInput` now use text of at least 16px on touch
devices, so Safari on iOS no longer zooms the page when a field receives focus.
Text size is unchanged when the primary pointer is a mouse or trackpad.

If you set a field's text size with `className`, add the same utility with the
`pointer-coarse:` variant to apply it on touch devices.
