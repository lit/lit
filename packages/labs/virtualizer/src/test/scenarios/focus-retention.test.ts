/**
 * @license
 * Copyright The Lit Project Contributors.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {html} from 'lit';
import {expect} from '@open-wc/testing';
import {ignoreBenignErrors, until} from '../helpers.js';
import {
  virtualizerFixture,
  DefaultItem,
} from '../virtualizer-test-utilities.js';
import {RenderItemFunction} from '../../virtualize.js';

// Items are focusable buttons, 50px tall, in a 400px scroller.
const renderItem = ((item: DefaultItem) => html`
  <button id=${item.index} class="item">${item.text}</button>
`) as RenderItemFunction<unknown>;

const activeId = (host: HTMLElement) => {
  const root = host.getRootNode() as Document | ShadowRoot;
  return root.activeElement?.id ?? null;
};

for (const useDirective of [false, true]) {
  describe(`focus retention (${useDirective ? 'virtualize() directive' : '<lit-virtualizer>'})`, () => {
    ignoreBenignErrors(beforeEach, afterEach);

    it('keeps the focused item rendered and focused after it scrolls out of the range (downwards)', async () => {
      const {host, virtualizer} = await virtualizerFixture({
        renderItem,
        useDirective,
      });
      const button = await until(() =>
        host.querySelector<HTMLElement>('[id="2"]')
      );
      button!.focus();
      expect(activeId(host)).to.equal('2');

      host.scrollTo({top: 20000});
      await virtualizer.layoutComplete;
      await until(() => !host.querySelector('[id="3"]'));

      expect(button!.isConnected).to.be.true;
      expect(activeId(host)).to.equal('2');
      expect(button!.textContent!.trim()).to.equal('Item 2');
    });

    it('keeps the focused item rendered and focused after it scrolls out of the range (upwards)', async () => {
      const {host, virtualizer} = await virtualizerFixture({
        renderItem,
        useDirective,
      });
      host.scrollTo({top: 20000});
      await virtualizer.layoutComplete;
      const button = await until(() =>
        host.querySelector<HTMLElement>('[id="402"]')
      );
      button!.focus();

      host.scrollTo({top: 0});
      await virtualizer.layoutComplete;
      await until(() => host.querySelector('[id="0"]'));

      expect(button!.isConnected).to.be.true;
      expect(activeId(host)).to.equal('402');
    });

    it('renders the items in the range normally while an item is retained', async () => {
      const {host, virtualizer} = await virtualizerFixture({
        renderItem,
        useDirective,
      });
      (await until(() => host.querySelector<HTMLElement>('[id="2"]')))!.focus();

      host.scrollTo({top: 20000});
      await virtualizer.layoutComplete;
      const item = await until(() => host.querySelector('[id="402"]'));
      // Each item in the range is rendered with its own index.
      expect(item!.textContent!.trim()).to.equal('Item 402');
    });

    it('releases the retained item once focus leaves it', async () => {
      const {host, virtualizer} = await virtualizerFixture({
        renderItem,
        useDirective,
      });
      const button = await until(() =>
        host.querySelector<HTMLElement>('[id="2"]')
      );
      button!.focus();
      host.scrollTo({top: 20000});
      await virtualizer.layoutComplete;
      await until(() => !host.querySelector('[id="3"]'));
      expect(button!.isConnected).to.be.true;

      button!.blur();
      await until(() => !button!.isConnected);
      expect(host.querySelector('[id="2"]')).to.equal(null);
    });
  });
}
