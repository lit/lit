---
'@lit-labs/ssr': patch
---

Escape `</style` when serializing an element's static styles. A `<style>`
element's contents are raw text, so CSS containing that sequence, which is
legal inside strings, comments and `url()` tokens, closed the element early
and the rest of the CSS was parsed as HTML.
