---
'lit-html': minor
---

Updated scoped custom elements integration to support the new standard
`customElementRegistry` API and deprecate the pre-standard `importNode` API.
A `creationScope` with a `null` `customElementRegistry` falls back to the
default registry, and a `Document` may still be used as `creationScope` to
control the rendered DOM's `ownerDocument`.
