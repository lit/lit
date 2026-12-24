/**
 * @license
 * Copyright The Lit Project Contributors.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import type {AttributePart} from '../lit-html.js';
import {setCommittedValue} from '../directive-helpers.js';

// This must be a string. In an attribute with static strings, returning
// `noChange` makes the part read its committed value back, compare it with
// itself, and concatenate it. An object would always be seen as a change, and a
// Symbol can't be concatenated.
const staleValue = 'lit$stale$';

/**
 * Marks the committed value of a single-expression AttributePart as stale.
 *
 * Directives that change an attribute through a DOM API and return `noChange`
 * leave the last value they returned as the part's committed value, even though
 * the attribute no longer has that value. Without this, rendering that same
 * value again later would be seen as unchanged, and wouldn't be committed.
 */
export const markCommittedValueStale = (part: AttributePart) =>
  setCommittedValue(
    part,
    part.strings === undefined ? staleValue : [staleValue]
  );
