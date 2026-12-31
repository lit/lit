/**
 * @license
 * Copyright The Lit Project Contributors.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {expect, fixture, html} from '@open-wc/testing';
import {LitVirtualizer} from '../../lit-virtualizer.js';
import {ignoreBenignErrors, pass} from '../helpers.js';

describe('scrolling past rows of different heights', () => {
  ignoreBenignErrors(beforeEach, afterEach);

  for (const finalHeight of [97, 397]) {
    it(`retains scroll position when a previously measured row reenters the render range with height ${finalHeight}px`, async function () {
      this.timeout(5000);

      const heights = [97, 97, 4445, 97];
      const items = heights.map((height, id) => ({id, height, revision: 0}));
      type Item = (typeof items)[number];
      const v = (await fixture(html`
        <lit-virtualizer
          scroller
          style="height: 400px; width: 300px"
          .items=${items}
          .keyFunction=${(item: Item) => item.id}
          .renderItem=${(item: Item) =>
            html`<div data-id=${item.id} style="height: ${item.height}px">
              ${item.id}: ${item.revision}
            </div>`}
        ></lit-virtualizer>
      `)) as LitVirtualizer<Item>;

      expect(v).to.be.instanceOf(LitVirtualizer);
      await pass(() => expect(v.scrollHeight).to.be.closeTo(4736, 1));

      // Allow scroll events, layout and ResizeObserver notifications to settle
      // even when scrolling within a single rendered item.
      const settle = () =>
        new Promise<void>((resolve) => setTimeout(resolve, 100));

      // Scroll through the tall item while refreshing the items' content.
      // The small final item has already been measured but will be outside the
      // render range until we approach the end of the tall item.
      for (let offset = 600; offset <= 4200; offset += 600) {
        v.scrollBy(0, 600);
        await settle();
        v.items = v.items.map((item) => ({
          ...item,
          height: item.id === 3 && offset === 1800 ? finalHeight : item.height,
          revision: offset,
        }));
        await settle();
        expect(v.scrollTop).to.be.closeTo(offset, 1);
        if (finalHeight === 97) {
          expect(v.scrollHeight).to.be.closeTo(4736, 1);
        }
      }
      // Cached sizes are tentative: if the offscreen item changed, it must
      // still be measured when it returns to the render range.
      expect(
        v.querySelector('[data-id="3"]')!.getBoundingClientRect().height
      ).to.equal(finalHeight);
      expect(v.scrollHeight).to.be.closeTo(4736 + finalHeight - 97, 1);
    });
  }
});
