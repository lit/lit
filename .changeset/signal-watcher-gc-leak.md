---
'@lit-labs/signals': patch
---

Fix a memory leak in `SignalWatcher` that prevented disconnected elements from
being garbage collected due to a reference cycle between
`elementFinalizationRegistry`, `elementForWatcher`, and the watcher notify
callback.
