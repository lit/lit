---
'@lit-labs/virtualizer': patch
---

`virtualize()`: after `items` is replaced, don't render from the previous range until the Virtualizer reports one for the new array. Before, a host re-render in that window called `keyFunction` and `renderItem` with `undefined` for indices past the end of a shorter array.
