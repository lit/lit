---
'@lit-labs/ssr': patch
---

Fix SSR rendering of boolean property values that reflect to boolean
attributes. A property binding such as `.checked=${false}` was rendered as
`checked="false"`, which the HTML parser interprets as `true` because boolean
attributes are set by their presence alone. Boolean values are now reflected
as `checked=""` when `true` and omitted entirely when `false`.
