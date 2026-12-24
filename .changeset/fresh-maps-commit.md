---
'lit-html': patch
'lit-element': patch
'lit': patch
---

Fix `styleMap()` and `classMap()` leaving stale styles or classes when, after an update, they are replaced by a string equal to the one they first rendered.
