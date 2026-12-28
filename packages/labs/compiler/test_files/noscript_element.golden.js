import { html } from 'lit-html';
import * as litHtmlPrivate_1 from "lit-html/private-ssr-support.js";
const { AttributePart: A_1 } = litHtmlPrivate_1._$LH;
const b_1 = i => i;
const lit_template_1 = { h: b_1 `<noscript><span>JavaScript is off</span></noscript><div></div>`, parts: [{ type: 1, index: 2, name: "class", strings: ["", ""], ctor: A_1 }] };
// `<noscript>` is only a raw text element when the HTML parser's scripting flag
// is set. Template contents are always parsed with it unset, so its children
// are markup and are counted when assigning part indices.
const markupInNoscript = { ["_$litType$"]: lit_template_1, values: ['red'] };
const lit_template_2 = { h: b_1 `<noscript><?></noscript>`, parts: [{ type: 2, index: 1 }] };
const bindingInNoscript = { ["_$litType$"]: lit_template_2, values: ['JavaScript is off'] };
const lit_template_3 = { h: b_1 `<noscript>a &lt; b</noscript><div></div>`, parts: [{ type: 1, index: 1, name: "class", strings: ["", ""], ctor: A_1 }] };
const escapedTextInNoscript = { ["_$litType$"]: lit_template_3, values: ['red'] };
