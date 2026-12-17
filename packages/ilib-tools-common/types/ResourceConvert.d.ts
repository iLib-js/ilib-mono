/**
 * Convert a plural resource to an ICU-style plural string resource.
 * This allows for shoe-horning plurals into systems that do not
 * support plurals, or at least don't offer a way to import them
 * properly. All other fields are copied from the plural resource
 * parameter into the returned resource string unchanged.
 * The complement function is convertICUToPluralRes() which does
 * the opposite.
 *
 * @example
 * if plural resource has source plurals like this:
 * {
 *   "one": "# item",
 *   "other": "# items"
 * }
 * and the pivot variable name is "count", then this function returns
 * a ResourceString instance that contains the string:
 *   "{count, plural, one {# item} other {# items}}"
 *
 * @param {ResourcePlural} resource the resource to convert into an
 * ICU-style plural resource string
 * @returns {ResourceString|undefined} the plural resource converted into a
 * string resource, or undefined if the resource is not a plural resource
 */
export function convertPluralResToICU(resource: ResourcePlural): ResourceString | undefined;
/**
 * Convert a an ICU-style plural string resource into plural resource.
 * This allows for shoe-horning plurals into systems that do not
 * support plurals, or at least don't offer a way to export them
 * properly. All other fields are copied from the string resource
 * parameter into the returned resource plural unchanged.
 * The complement function is convertPluralResToICU() which does
 * the opposite.
 *
 * @param {ResourceString} resource the ICU-style plural resource string
 * to convert into a plural resource
 * @returns {ResourcePlural|undefined} the resource string converted into a
 * plural resource, or undefined if the resource is not a string resource
 */
export function convertICUToPluralRes(resource: ResourceString): ResourcePlural | undefined;
import ResourcePlural from "./ResourcePlural.js";
import ResourceString from "./ResourceString.js";
