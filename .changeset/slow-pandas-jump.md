---
'@lit/react': patch
---

Only set custom element properties that changed since the previous render, so a property the element updated itself is not reset by an unrelated re-render.
