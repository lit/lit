---
'@lit/reactive-element': patch
---

Reset `__reflectingProperty` in a `finally` block during attribute-to-property
and property-to-attribute reflection so exceptions thrown by custom property
setters, converters, or `setAttribute` do not permanently block subsequent
attribute/property updates.
