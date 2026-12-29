---
'@lit/localize-tools': patch
---

Fix transform mode dropping the expression from quoted property bindings, such as `.placeholder="${msg('Message')}"`. The output had no expression left in the binding, so lit-html set an attribute literally named `.placeholder` instead of the property.
