---
'@lit-labs/ssr': patch
---

Reject attribute names that cannot be serialized when rendering an element's
attributes. `setAttribute()` throws an `InvalidCharacterError` for a name
containing a space or a quote in the browser, but the server DOM shim accepts
it, so a name built from data could break out of the start tag it was written
into and add attributes such as event handlers to the emitted HTML.
