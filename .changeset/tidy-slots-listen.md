---
'@lit-labs/ssr': patch
---

Fix the server-side event path for bound slot names (`<slot name=${...}>`) and
bound `slot` attributes (`slot=${...}`). The bound values are now resolved
when tracking slots, so events dispatched by slotted elements go through the
matching slot and shadow root instead of skipping them or going through the
unnamed slot.
