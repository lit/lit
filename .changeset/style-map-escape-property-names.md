---
'lit-html': patch
'lit': patch
---

`styleMap` now serializes CSS property names into the style attribute text with
CSSOM's serialize-an-identifier algorithm, matching the names
`CSSStyleDeclaration.setProperty()` sets on subsequent renders. Previously a
name that needs escaping, such as `'--$size'`, was written out raw: the first
render emitted invalid CSS that the browser dropped while later renders set the
property, and a name carrying `:` or `;` added declarations to the element that
no later render set.
