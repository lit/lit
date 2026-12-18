/**
 * @license
 * Copyright The Lit Project Contributors.
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {directive} from '../directive.js';
import type {DirectiveParameters, PartInfo} from '../directive.js';
import type {AttributePart} from '../lit-html.js';
import {DOMTokenMapDirective} from './private-dom-token-map.js';
import type {DOMTokenMap} from './private-dom-token-map.js';

/**
 * A key-value set of class names to truthy values. Keys may contain
 * multiple whitespace-separated class names. If a class name appears in
 * multiple keys, the last value wins, including a later falsy value
 * overriding an earlier truthy one.
 */
export interface ClassInfo extends DOMTokenMap {}

const expandClassInfo = (classInfo: ClassInfo): ClassInfo => {
  const classes: ClassInfo = Object.create(null);
  for (const name in classInfo) {
    const value = !!classInfo[name];
    for (const className of name.split(/\s+/)) {
      if (className !== '') {
        classes[className] = value;
      }
    }
  }
  return classes;
};

class ClassMapDirective extends DOMTokenMapDirective {
  constructor(partInfo: PartInfo) {
    if (
      partInfo.type !== 2 /* ATTRIBUTE */ ||
      partInfo.name !== 'class' ||
      (partInfo.strings?.length as number) > 2
    ) {
      throw new Error(
        '`classMap()` can only be used in the `class` attribute ' +
          'and must be the only part in the attribute.'
      );
    }
    super(partInfo, {attributeName: 'class', propertyName: 'classList'});
  }

  override render(classInfo: ClassInfo) {
    return super.render(expandClassInfo(classInfo));
  }

  override update(
    part: AttributePart,
    [classInfo]: DirectiveParameters<this>
  ) {
    return super.update(part, [expandClassInfo(classInfo)]);
  }
}

/**
 * A directive that applies dynamic CSS classes.
 *
 * This must be used in the `class` attribute and must be the only part used in
 * the attribute. It takes each property in the `classInfo` argument and adds
 * the property name to the element's `classList` if the property value is
 * truthy; if the property value is falsy, the property name is removed from
 * the element's `class`. Keys may contain multiple whitespace-separated
 * class names, which are applied or removed individually. If a class name
 * appears in multiple keys, the last value wins, including a later falsy
 * value overriding an earlier truthy one.
 *
 * For example `{foo: bar}` applies the class `foo` if the value of `bar` is
 * truthy.
 *
 * @param classInfo
 */
export const classMap = directive(ClassMapDirective);

/**
 * The type of the class that powers this directive. Necessary for naming the
 * directive's return type.
 */
export type {ClassMapDirective};
