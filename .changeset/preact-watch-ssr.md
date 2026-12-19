---
'@lit-labs/preact-signals': patch
---

Avoid subscribing to Preact signals during server rendering so later writes do not try to update a server-rendered part.
