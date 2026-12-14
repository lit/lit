/**
 * @license
 * Copyright The Lit Project Contributors.
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {AttributePart, noChange} from '../lit-html.js';
import {
  directive,
  Directive,
  DirectiveParameters,
  PartInfo,
  PartType,
} from '../directive.js';

/**
 * A key-value set of class names to truthy values. Keys may contain
 * multiple whitespace-separated class names. If a class name appears in
 * multiple keys, the last value wins, including a later falsy value
 * overriding an earlier truthy one.
 */
export interface ClassInfo {
  [name: string]: string | boolean | number;
}

/**
 * Expands whitespace-separated class names in the keys of `classInfo` into
 * individual class names. If a class name appears in multiple keys, the
 * last value wins.
 */
const expandClassInfo = (classInfo: ClassInfo): Map<string, boolean> => {
  const classes = new Map<string, boolean>();
  for (const name in classInfo) {
    const value = !!classInfo[name];
    for (const className of name.split(/\s+/)) {
      if (className !== '') {
        classes.set(className, value);
      }
    }
  }
  return classes;
};

class ClassMapDirective extends Directive {
  /**
   * Stores the ClassInfo object applied to a given AttributePart.
   * Used to unset existing values when a new ClassInfo object is applied.
   */
  private _previousClasses?: Set<string>;
  private _staticClasses?: Set<string>;

  constructor(partInfo: PartInfo) {
    super(partInfo);
    if (
      partInfo.type !== PartType.ATTRIBUTE ||
      partInfo.name !== 'class' ||
      (partInfo.strings?.length as number) > 2
    ) {
      throw new Error(
        '`classMap()` can only be used in the `class` attribute ' +
          'and must be the only part in the attribute.'
      );
    }
  }

  render(classInfo: ClassInfo) {
    const enabledClasses = [...expandClassInfo(classInfo)]
      .filter(([, value]) => value)
      .map(([name]) => name);
    // Add spaces to ensure separation from static classes
    return ' ' + enabledClasses.join(' ') + ' ';
  }

  override update(part: AttributePart, [classInfo]: DirectiveParameters<this>) {
    // Remember dynamic classes on the first render
    if (this._previousClasses === undefined) {
      this._previousClasses = new Set();
      if (part.strings !== undefined) {
        this._staticClasses = new Set(
          part.strings
            .join(' ')
            .split(/\s/)
            .filter((s) => s !== '')
        );
      }
      for (const [name, value] of expandClassInfo(classInfo)) {
        if (value && !this._staticClasses?.has(name)) {
          this._previousClasses.add(name);
        }
      }
      return this.render(classInfo);
    }

    const classList = part.element.classList;
    const classes = expandClassInfo(classInfo);

    // Remove old classes that no longer apply
    for (const name of this._previousClasses) {
      if (!classes.has(name)) {
        classList.remove(name);
        this._previousClasses.delete(name);
      }
    }

    // Add or remove classes based on their classMap value
    for (const [name, value] of classes) {
      // We explicitly want a loose truthy check of `value` because it seems
      // more convenient that '' and 0 are skipped.
      if (
        value !== this._previousClasses.has(name) &&
        !this._staticClasses?.has(name)
      ) {
        if (value) {
          classList.add(name);
          this._previousClasses.add(name);
        } else {
          classList.remove(name);
          this._previousClasses!.delete(name);
        }
      }
    }
    return noChange;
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
