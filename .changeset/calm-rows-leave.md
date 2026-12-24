---
'lit-html': patch
'lit-element': patch
'lit': patch
---

Fix `repeat()` not disconnecting an `AsyncDirective` returned directly by the item template when its item is removed. The directive's `disconnected()` callback now runs on removal, and it no longer receives later connection changes.
