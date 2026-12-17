---
'@lit-labs/virtualizer': patch
---

Keep the focused item rendered when it scrolls out of the visible range, so focus is no longer lost to `document.body`. `renderItem` and `keyFunction` in the `virtualize()` directive now receive the item's index directly rather than offsetting it on each call; the values they receive are unchanged.
