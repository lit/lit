/**
 * @license
 * Copyright The Lit Project Contributors.
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {LitElement, html} from 'lit';
import {assert} from '@esm-bundle/chai';

import {SignalWatcher, Signal} from '../index.js';
import {customElement, property} from 'lit/decorators.js';

let elementNameId = 0;
const generateElementName = () => `test-${elementNameId++}`;

suite('SignalWatcher', () => {
  let container: HTMLElement;

  setup(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  teardown(() => {
    container?.remove();
  });

  test('watches a signal', async () => {
    const count = new Signal.State(0);
    class TestElement extends SignalWatcher(LitElement) {
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);

    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 0');

    count.set(1);
    // await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 1');
  });

  test('non-signal updates work', async () => {
    const count = new Signal.State(0);
    let renderCount = 0;
    class TestElement extends SignalWatcher(LitElement) {
      @property()
      foo = 'foo';

      override render() {
        renderCount++;
        return html`
          <p>count: ${count.get()}</p>
          <p>foo: ${this.foo}</p>
        `;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);

    await el.updateComplete;
    const p1 = el.shadowRoot!.querySelectorAll('p')[0]!;
    const p2 = el.shadowRoot!.querySelectorAll('p')[1]!;

    assert.equal(p1.textContent, 'count: 0');
    assert.equal(p2.textContent, 'foo: foo');
    assert.equal(renderCount, 1);

    count.set(1);
    await el.updateComplete;
    assert.equal(p1.textContent, 'count: 1');
    assert.equal(p2.textContent, 'foo: foo');
    assert.equal(renderCount, 2);

    el.foo = 'bar';
    await el.updateComplete;
    assert.equal(p1.textContent, 'count: 1');
    assert.equal(p2.textContent, 'foo: bar');
    assert.equal(renderCount, 3);

    count.set(2);
    el.foo = 'baz';
    await el.updateComplete;
    assert.equal(p1.textContent, 'count: 2');
    assert.equal(p2.textContent, 'foo: baz');
    assert.equal(renderCount, 4);
  });

  test('unsubscribes to a signal on element disconnect', async () => {
    let readCount = 0;
    const count = new Signal.State(0);
    const countPlusOne = new Signal.Computed(() => {
      readCount++;
      return count.get() + 1;
    });

    class TestElement extends SignalWatcher(LitElement) {
      override render() {
        return html`<p>count: ${countPlusOne.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);

    // First render, expect one read of the signal
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 1');
    assert.equal(readCount, 1);

    // Updates work
    count.set(1);
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 2');
    assert.equal(readCount, 2);

    // Disconnect the element
    el.remove();
    await el.updateComplete;

    // Expect no reads while disconnected
    count.set(2);
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 2');
    assert.equal(readCount, 2);

    // Even after an update
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 2');
    assert.equal(readCount, 2);

    // Reconnect the element
    container.append(el);
    assert.isTrue(el.isConnected);
    // The mixin causes the element to update on re-connect
    assert.isTrue(el.isUpdatePending);

    // So when reconnected, we still have the old value
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 2');
    assert.equal(readCount, 2);

    // But after an update, we get the new value
    await el.updateComplete;
    assert.equal(countPlusOne.get(), 3);
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 3');
    assert.equal(readCount, 3);

    // When signals change again we get the new value
    count.set(3);
    assert.isTrue(el.isUpdatePending);
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 4');
    assert.equal(readCount, 4);
  });

  test('unsubscribes to a signal on element disconnect with pending update', async () => {
    let readCount = 0;
    const count = new Signal.State(0);
    const countPlusOne = new Signal.Computed(() => {
      readCount++;
      return count.get() + 1;
    });

    class TestElement extends SignalWatcher(LitElement) {
      override render() {
        return html`<p>count: ${countPlusOne.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);

    // First render, expect one read of the signal
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 1');
    assert.equal(readCount, 1);

    // Updates work
    count.set(1);
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 2');
    assert.equal(readCount, 2);

    // Update signal and disconnect the element
    count.set(2);
    el.remove();

    // Expect update to complete
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 3');
    assert.equal(readCount, 3);

    // Expect no reads while disconnected
    count.set(3);
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 3');
    assert.equal(readCount, 3);

    // Even after an update
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 3');
    assert.equal(readCount, 3);

    // Reconnect the element
    container.append(el);
    assert.isTrue(el.isConnected);
    // The mixin causes the element to update on re-connect
    assert.isTrue(el.isUpdatePending);

    // So when reconnected, we still have the old value
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 3');
    assert.equal(readCount, 3);

    // But after an update, we get the new value
    await el.updateComplete;
    assert.equal(countPlusOne.get(), 4);
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 4');
    assert.equal(readCount, 4);

    // When signals change again we get the new value
    count.set(4);
    assert.isTrue(el.isUpdatePending);
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 5');
    assert.equal(readCount, 5);
  });

  // TODO: no longer abstract, so this test is no longer relevant. Remove?
  test.skip('type-only test where mixin on an abstract class preserves abstract type', () => {
    if (true as boolean) {
      // This is a type-only test. Do not run it.
      return;
    }
    abstract class BaseEl extends LitElement {
      abstract foo(): void;
    }
    // @ts-expect-error foo() needs to be implemented.
    class TestEl extends SignalWatcher(BaseEl) {}
    console.log(TestEl); // usage to satisfy eslint.
    // @ts-expect-error foo() needs to be implemented.
    const TestElFromAbstractSignalWatcher = SignalWatcher(BaseEl);
    new TestElFromAbstractSignalWatcher();

    // This is fine, passed in class is not abstract.
    const TestElFromConcreteClass = SignalWatcher(LitElement);
    new TestElFromConcreteClass();
  });

  // TODO: no longer abstract, so this test is no longer relevant. Remove?
  test.skip('class returned from signal-watcher should be directly instantiatable if non-abstract', async () => {
    const count = new Signal.State(0);
    class TestEl extends LitElement {
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    const TestElWithSignalWatcher = SignalWatcher(TestEl);
    customElements.define(generateElementName(), TestElWithSignalWatcher);
    const el = new TestElWithSignalWatcher();
    container.append(el);

    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 0');

    count.set(count.get() + 1);

    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 1');
  });

  test('watches signals across multiple disconnect and reconnect cycles', async () => {
    const count = new Signal.State(0);
    class TestElement extends SignalWatcher(LitElement) {
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();

    for (let cycle = 0; cycle < 3; cycle++) {
      container.append(el);
      await el.updateComplete;
      assert.equal(
        el.shadowRoot?.querySelector('p')?.textContent,
        `count: ${count.get()}`
      );

      count.set(count.get() + 1);
      await el.updateComplete;
      assert.equal(
        el.shadowRoot?.querySelector('p')?.textContent,
        `count: ${count.get()}`
      );

      el.remove();
      await new Promise((r) => setTimeout(r, 0));
      assert.isFalse(Signal.subtle.hasSinks(count));

      const staleCount = count.get();
      count.set(staleCount + 1);
      await el.updateComplete;
      assert.equal(
        el.shadowRoot?.querySelector('p')?.textContent,
        `count: ${staleCount}`
      );
    }
  });

  const gcTest = typeof globalThis.gc === 'function' ? test : test.skip;

  const forceGc = async () => {
    // Force GC cycles across event loop turns so disconnectedCallback
    // microtasks and garbage collection can run.
    for (let i = 0; i < 10; i++) {
      await new Promise((r) => setTimeout(r, 1));
      gc();
    }
  };

  gcTest('watcher does not hold onto element after disconnect', async () => {
    const count = new Signal.State(0);
    @customElement(generateElementName())
    class TestElement extends SignalWatcher(LitElement) {
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    const elementCount = 50;

    // Make, add, and remove a bunch of elements in a helper scope so no local
    // variable keeps the last element alive on the stack.
    const createAndRemove = async () => {
      const refs: Array<WeakRef<TestElement>> = [];
      for (let i = 0; i < elementCount; i++) {
        const el = new TestElement();
        refs.push(new WeakRef(el));
        container.append(el);
        await el.updateComplete;
        assert.equal(
          el.shadowRoot?.querySelector('p')?.textContent,
          'count: 0'
        );
        el.remove();
      }
      return refs;
    };
    const elementRefs = await createAndRemove();
    assert.equal(container.children.length, 0);

    await forceGc();

    const survivingElements = elementRefs.filter(
      (ref) => ref.deref() !== undefined
    );
    assert.equal(survivingElements.length, 0);
    assert.isFalse(Signal.subtle.hasSinks(count));
  });

  gcTest(
    'watcher does not hold onto element after reconnect and disconnect',
    async () => {
      const count = new Signal.State(0);
      @customElement(generateElementName())
      class TestElement extends SignalWatcher(LitElement) {
        override render() {
          return html`<p>count: ${count.get()}</p>`;
        }
      }

      const createReconnectAndRemove = async () => {
        const el = new TestElement();
        const ref = new WeakRef(el);
        container.append(el);
        await el.updateComplete;
        assert.equal(
          el.shadowRoot?.querySelector('p')?.textContent,
          'count: 0'
        );

        el.remove();
        await new Promise((r) => setTimeout(r, 0));
        count.set(1);

        container.append(el);
        await el.updateComplete;
        assert.equal(
          el.shadowRoot?.querySelector('p')?.textContent,
          'count: 1'
        );

        count.set(2);
        await el.updateComplete;
        assert.equal(
          el.shadowRoot?.querySelector('p')?.textContent,
          'count: 2'
        );

        el.remove();
        return ref;
      };

      const elementRef = await createReconnectAndRemove();
      await forceGc();

      assert.isUndefined(elementRef.deref());
      assert.isFalse(Signal.subtle.hasSinks(count));
    }
  );

  gcTest(
    'watcher does not hold onto element after manualDispose effect is disposed while disconnected',
    async () => {
      const count = new Signal.State(0);
      let effectCount = 0;
      @customElement(generateElementName())
      class TestElement extends SignalWatcher(LitElement) {
        override render() {
          return html`<p>count: ${count.get()}</p>`;
        }
      }

      const createAndDispose = async () => {
        const el = new TestElement();
        const ref = new WeakRef(el);
        container.append(el);
        await el.updateComplete;
        const dispose = el.updateEffect(
          () => {
            effectCount = count.get();
          },
          {manualDispose: true}
        );
        await el.updateComplete;
        assert.equal(effectCount, 0);

        el.remove();
        await new Promise((r) => setTimeout(r, 0));
        count.set(1);
        await new Promise((r) => setTimeout(r, 0));
        assert.equal(effectCount, 1);

        dispose();
        count.set(2);
        await new Promise((r) => setTimeout(r, 0));
        assert.equal(effectCount, 1);
        return ref;
      };

      const elementRef = await createAndDispose();
      await forceGc();

      assert.isUndefined(elementRef.deref());
      assert.isFalse(Signal.subtle.hasSinks(count));
    }
  );

  test('updateEffect notifies signal updates (after update by default)', async () => {
    const count = new Signal.State(0);
    const other = new Signal.State(0);
    let effectCount = 0;
    let effectOther = 0;
    let effectCalled = 0;
    class TestElement extends SignalWatcher(LitElement) {
      constructor() {
        super();
        this.updateEffect(() => {
          effectCount = count.get();
          effectOther = other.get();
          effectCalled++;
        });
      }
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);
    await el.updateComplete;
    // Called initially
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 0');
    assert.equal(effectCount, 0);
    assert.equal(effectOther, 0);
    assert.equal(effectCalled, 1);

    // Called when signal updates that's used in render
    count.set(1);
    await el.updateComplete;
    assert.equal(el.shadowRoot?.querySelector('p')?.textContent, 'count: 1');
    assert.equal(effectCount, 1);
    assert.equal(effectOther, 0);
    assert.equal(effectCalled, 2);

    // Called when any accessed signal updates
    other.set(1);
    await el.updateComplete;
    assert.equal(effectCount, 1);
    assert.equal(effectOther, 1);
    assert.equal(effectCalled, 3);

    // Called when render signal and other signal updates
    count.set(2);
    other.set(2);
    await el.updateComplete;
    assert.equal(effectCount, 2);
    assert.equal(effectOther, 2);
    assert.equal(effectCalled, 4);

    // *Not* called when element updates
    el.requestUpdate();
    await el.updateComplete;
    assert.equal(effectCount, 2);
    assert.equal(effectOther, 2);
    assert.equal(effectCalled, 4);
  });

  test('updateEffect notifies signal updates beforeUpdate', async () => {
    const count = new Signal.State(0);
    const other = new Signal.State(0);
    let effectCount = 0;
    let effectOther = 0;
    let effectTextContent = '';
    let effectCalled = 0;
    class TestElement extends SignalWatcher(LitElement) {
      constructor() {
        super();
        this.updateEffect(
          () => {
            effectTextContent = this.hasUpdated
              ? el.shadowRoot!.querySelector('p')!.textContent!
              : '';
            effectCount = count.get();
            effectOther = other.get();
            effectCalled++;
          },
          {beforeUpdate: true}
        );
      }
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);
    await el.updateComplete;
    // Called initially
    assert.equal(effectTextContent, '');
    assert.equal(effectCount, 0);
    assert.equal(effectOther, 0);
    assert.equal(effectCalled, 1);

    // Called when signal updates that's used in render
    count.set(1);
    await el.updateComplete;
    assert.equal(effectTextContent, 'count: 0');
    assert.equal(effectCount, 1);
    assert.equal(effectOther, 0);
    assert.equal(effectCalled, 2);

    // Called when any accessed signal updates
    other.set(1);
    await el.updateComplete;
    assert.equal(effectTextContent, 'count: 1');
    assert.equal(effectCount, 1);
    assert.equal(effectOther, 1);
    assert.equal(effectCalled, 3);

    // Called when render signal and other signal updates
    count.set(2);
    other.set(2);
    await el.updateComplete;
    assert.equal(effectTextContent, 'count: 1');
    assert.equal(effectCount, 2);
    assert.equal(effectOther, 2);
    assert.equal(effectCalled, 4);

    // *Not* called when element updates
    el.requestUpdate();
    assert.equal(effectTextContent, 'count: 1');
    await el.updateComplete;
    assert.equal(effectCount, 2);
    assert.equal(effectOther, 2);
    assert.equal(effectCalled, 4);
  });

  test('effects disposed when disconnected', async () => {
    const count = new Signal.State(0);
    class TestElement extends SignalWatcher(LitElement) {
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);
    await el.updateComplete;
    let effectCount = 0;
    el.updateEffect(() => {
      effectCount = count.get();
    });
    await el.updateComplete;
    assert.equal(effectCount, 0);
    el.remove();
    await el.updateComplete;
    count.set(1);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(effectCount, 0);
  });

  test('can manually dispose of effects', async () => {
    const count = new Signal.State(0);
    const other = new Signal.State(0);
    class TestElement extends SignalWatcher(LitElement) {
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);
    await el.updateComplete;
    let effectOther = undefined;
    const disposeEffect = el.updateEffect(() => {
      effectOther = other.get();
    });
    await el.updateComplete;
    assert.equal(effectOther, 0);
    other.set(1);
    await el.updateComplete;
    assert.equal(effectOther, 1);
    disposeEffect();
    other.set(2);
    await el.updateComplete;
    assert.equal(effectOther, 1);
  });

  test('effects not disposed when manualDispose set', async () => {
    const count = new Signal.State(0);
    class TestElement extends SignalWatcher(LitElement) {
      override render() {
        return html`<p>count: ${count.get()}</p>`;
      }
    }
    customElements.define(generateElementName(), TestElement);
    const el = new TestElement();
    container.append(el);
    await el.updateComplete;
    let effectManualCount1 = 0;
    let effectManualCount2 = 0;
    let effectAutoCount = 0;
    const disposeEffectManual1 = el.updateEffect(
      () => {
        effectManualCount1 = count.get();
      },
      {manualDispose: true}
    );
    const disposeEffectManual2 = el.updateEffect(
      () => {
        effectManualCount2 = count.get();
      },
      {manualDispose: true}
    );
    el.updateEffect(() => {
      effectAutoCount = count.get();
    });
    await el.updateComplete;
    assert.equal(effectManualCount1, 0);
    assert.equal(effectManualCount2, 0);
    assert.equal(effectAutoCount, 0);
    el.remove();
    await new Promise((r) => setTimeout(r, 0));
    count.set(1);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(effectManualCount1, 1);
    assert.equal(effectManualCount2, 1);
    assert.equal(effectAutoCount, 0);
    disposeEffectManual1();
    count.set(2);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(effectManualCount1, 1);
    assert.equal(effectManualCount2, 2);
    assert.equal(effectAutoCount, 0);
    disposeEffectManual2();
    count.set(3);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(effectManualCount1, 1);
    assert.equal(effectManualCount2, 2);
    assert.equal(effectAutoCount, 0);
  });
});

declare global {
  function gc(): void;
}
