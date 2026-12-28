import {html} from 'lit-html';

// `<noscript>` is only a raw text element when the HTML parser's scripting flag
// is set. Template contents are always parsed with it unset, so its children
// are markup and are counted when assigning part indices.
const markupInNoscript = html`<noscript><span>JavaScript is off</span></noscript><div class=${'red'}></div>`;

const bindingInNoscript = html`<noscript>${'JavaScript is off'}</noscript>`;

const escapedTextInNoscript = html`<noscript>a &lt; b</noscript><div class=${'red'}></div>`;
