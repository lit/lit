---
'lit-html': patch
'lit-element': patch
'lit': patch
---

Fix `AsyncDirective`s in a template not being disconnected when the `ChildPart` that rendered the template is updated to render an iterable (for example, an array). Their `disconnected()` callbacks now run, so resources they hold are released.
