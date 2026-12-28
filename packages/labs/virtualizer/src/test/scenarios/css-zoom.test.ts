/**
 * @license
 * Copyright The Lit Project Contributors.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {expect, fixture, html} from '@open-wc/testing';
import {array, ignoreBenignErrors, pass} from '../helpers.js';
import {grid} from '../../layouts/grid.js';
import {LitVirtualizer} from '../../lit-virtualizer.js';

describe('CSS zoom', () => {
  ignoreBenignErrors(beforeEach, afterEach);

  beforeEach(function () {
    if (!('currentCSSZoom' in Element.prototype)) {
      this.skip();
    }
  });

  for (const zoom of [0.8, 1.25]) {
    it(`keeps four grid columns at zoom ${zoom}`, async () => {
      const root = await fixture(html`
        <div style="zoom: ${zoom}">
          <lit-virtualizer
            scroller
            style="width: 400px; height: 200px"
            .layout=${grid({
              itemSize: {width: '100px', height: '50px'},
              gap: '0px',
              flex: false,
            })}
            .items=${array(100)}
            .renderItem=${(i: number) => html`<div class="item">${i}</div>`}
          ></lit-virtualizer>
        </div>
      `);
      const list = root.querySelector('lit-virtualizer')!;
      expect(list).to.be.instanceOf(LitVirtualizer);
      await pass(() => {
        const items = list.querySelectorAll('.item');
        const top = items[0].getBoundingClientRect().top;
        expect(items[3].getBoundingClientRect().top).to.equal(top);
        expect(items[4].getBoundingClientRect().top).to.be.greaterThan(top);
      });
    });
  }

  it('measures rows in host units with nested zoom', async () => {
    const root = await fixture(html`
      <div style="zoom: 0.8">
        <lit-virtualizer
          scroller
          style="zoom: 0.75; width: 240px; height: 160px"
          .items=${array(100)}
          .renderItem=${(i: number) =>
            html`<div class="row" style="height: 50px">${i}</div>`}
        ></lit-virtualizer>
      </div>
    `);
    await pass(() => {
      const rows = root.querySelectorAll('.row');
      expect(rows[1].getBoundingClientRect().top).to.be.closeTo(
        rows[0].getBoundingClientRect().bottom,
        0.5
      );
    });
  });

  for (const zoom of [1, 0.5]) {
    it(`pins a distant item in an external scroller at zoom ${zoom}`, async () => {
      const root = await fixture<HTMLElement>(html`
        <div style="overflow: auto; height: 200px; width: 300px">
          <lit-virtualizer
            style="zoom: ${zoom}"
            .items=${array(500)}
            .renderItem=${(i: number) =>
              html`<div id="item-${i}" style="height: 40px">${i}</div>`}
          ></lit-virtualizer>
        </div>
      `);
      const list = root.querySelector<LitVirtualizer>('lit-virtualizer')!;
      await pass(() => expect(list.querySelector('#item-0')).to.exist);
      list.element(300)!.scrollIntoView({block: 'start'});
      await pass(() => {
        const item = list.querySelector('#item-300')!;
        expect(item.getBoundingClientRect().top).to.be.closeTo(
          root.getBoundingClientRect().top,
          1
        );
      });
    });
  }
});
