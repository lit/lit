---
'@oicl-lit/gen-wrapper-svelte': patch
---

Type the wrapper's `$props()` with an annotation (`const {...}: Props & Events & Slots = $props()`) instead of the generic argument. svelte2tsx 0.7.62 and later ignore the generic form when inferring props, so the emitted `.d.ts` typed every prop as required `any`.
