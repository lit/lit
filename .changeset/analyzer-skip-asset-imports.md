---
'@oicl-lit/analyzer': patch
---

Stop reporting `Could not resolve specifier … to filesystem path` for `import` statements of bundler-handled assets, such as `./styles.css?inline`, `./global.css` or `./icon.svg?raw`. TypeScript cannot resolve these to a file, and they cannot hold declarations, so the analyzer now skips them quietly. An unresolvable script import (`./missing.js`, `missing-package`) and an unresolvable re-export are still reported.
