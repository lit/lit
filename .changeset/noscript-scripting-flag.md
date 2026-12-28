---
'@lit-labs/ssr': patch
'@lit-labs/compiler': patch
'@lit-labs/analyzer': patch
'@lit/localize-tools': patch
---

Parse template HTML with parse5's scripting flag off. lit-html parses the same
HTML as the contents of a `<template>` element, where the HTML parser's
scripting flag is never set, so `<noscript>` children are markup. parse5
defaults the flag on, which made `<noscript>` a raw text element and shifted
part and node indices away from the ones lit-html assigns in the browser.
