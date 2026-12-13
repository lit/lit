---
'@lit-labs/rollup-plugin-minify-html-literals': patch
---

Preserve HTML comments containing template expressions during minification so `splitHTMLByPlaceholder()` does not throw when `removeComments` is enabled.
