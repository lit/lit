---
'lit-html': patch
'lit-element': patch
'lit': patch
'@lit-labs/compiler': patch
---

Treat `iframe`, `noembed`, `noframes` and `xmp` as raw text elements when scanning template HTML, so a binding in their text content gets a part instead of shifting every later binding's value onto the preceding part.
