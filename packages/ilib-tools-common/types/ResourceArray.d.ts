export default ResourceArray;
/**
 * A class that models a resource that is an array of strings.
 */
declare class ResourceArray extends Resource {
    /**
     * Calculate a resource key string for this class of resource given the
     * parameters. All arguments are optional for call-site flexibility.
     *
     * @param {String=} project the project of the array
     * @param {String=} context the context of the array
     * @param {String=} locale the locale of the array
     * @param {String=} reskey the key of the array
     * @static
     * @return {String} a hash key
     */
    static hashKey(project?: string | undefined, context?: string | undefined, locale?: string | undefined, reskey?: string | undefined): string;
    /**
     * Construct a new ResourceArray instance.
     *
     * Arrays of strings are used in Android apps, as well as some other
     * places, to specify things like the values for a drop-down box in
     * a UI.<p>
     *
     * The properties in the props parameter may be any of the following:
     *
     * <ul>
     * <li><i>key</i> {String} - The unique key of the array resource
     * <li><i>locale</i> {String} - The locale specifier that gives the
     * languages that the array's strings are written in
     * <li><i>pathName</i> {String} - The path to the file that contains
     * this array resource
     * <li><i>context</i> {String} - The context for this resource,
     * such as "landscape mode", or "7200dp", which differentiates it
     * from the base resource that has no special context. The default
     * if this property is not specified is undefined, meaning no
     * context.
     * <li><i>source</i> {Array.&lt;String&gt;} An array of strings
     * that are the source language values of this resource
     * <li><i>target</i> {Array.&lt;String&gt;} An array of strings
     * that are the target language values of this resource
     * </ul>
     *
     * @constructor
     * @param {Object} props Any of the properties given above
     */
    constructor(props: any);
    source: any[];
    subtype: any;
    locale: string;
    /**
     * Set the array of source strings for this resource.
     *
     * @param {Array.<String>} arr the array of strings to set
     * as the source array
     */
    setSource(arr: Array<string>): void;
    /**
     * Set the array of target strings for this resource.
     *
     * @param {Array.<String>} arr the array of strings to set
     * as the target array
     */
    setTarget(arr: Array<string>): void;
    /**
     * Return the array of source strings. This method is here
     * for backwards compatilibity with the loctool plugins.
     *
     * @deprecated Use getSource() instead
     * @returns {Array.<String>} the array of source strings
     */
    getSourceArray(): Array<string>;
    /**
     * Return the array of target strings. This method is here
     * for backwards compatilibity with the loctool plugins.
     *
     * @deprecated Use getTarget() instead
     * @returns {Array.<String>} the array of target strings
     */
    getTargetArray(): Array<string>;
    /**
     * Return the source string with the given index into the array.
     *
     * @param {number} i The index of the string being sought
     * @returns {String|undefined} the value of the string at index i or
     * undefined if i is outside the bounds of the array
     */
    getSourceItem(i: number): string | undefined;
    /**
     * Return the target string with the given index into the array.
     *
     * @param {number} i The index of the string being sought
     * @returns {String|undefined} the value of the string at index i or
     * undefined if i is outside the bounds of the array
     */
    getTargetItem(i: number): string | undefined;
    /**
     * Add a string to the source array at index i.
     *
     * @param {number} i the index at which to add the string
     * @param {String} str the string to add
     */
    addSourceItem(i: number, str: string): void;
    /**
     * Add a string to the target array at index i.
     *
     * @param {number} i the index at which to add the string
     * @param {String} str the string to add
     */
    addTargetItem(i: number, str: string): void;
    /**
     * Return the length of the array of strings in this resource.
     *
     * @returns {number} the length of the array of strings in this
     * resource
     */
    size(): number;
    /**
     * Clone this resource and override the properties with the given ones.
     *
     * @params {Object|undefined} overrides optional properties to override in
     * the cloned object
     * @returns {ResourceArray} a clone of this resource
     */
    clone(overrides: any): ResourceArray;
    /**
     * Return true if the other resources contains the same resources as
     * the current one. The pathName, state, and comment fields are
     * ignored as minor variations.
     * @param {Resource} other another resource to test against the current one
     * @returns {boolean} true if these represent the same resource, false otherwise
     */
    equals(other: Resource): boolean;
    /**
     * Return the a hash key that uniquely identifies the translation of
     * this resource to the given locale.
     *
     * @param {String} locale a locale spec of the desired translation
     * @return {String} a unique hash key for this resource
     */
    hashKeyForTranslation(locale: string): string;
    /**
     * Return the a hash key that uniquely identifies the translation of
     * this resource to the given locale.
     *
     * @param {String} locale a locale spec of the desired translation
     * @return {String} a unique hash key for this resource
     */
    cleanHashKeyForTranslation(locale: string): string;
}
declare namespace ResourceArray {
    let resClass: string;
}
import Resource from "./Resource.js";
