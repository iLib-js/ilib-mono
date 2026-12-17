export default ResourceString;
/**
 * Represents a string resource from a resource file or
 * extracted from the code.
 */
declare class ResourceString extends Resource {
    /**
     * Calculate a resource key string for this class of resource given the
     * parameters. Trailing arguments are optional (callers often omit flavor,
     * context, and sourceHash).
     *
     * @param {String=} project the project of the string
     * @param {String=} locale the locale of the string
     * @param {String=} reskey the key of the string
     * @param {String=} datatype the datatype of the string
     * @param {String=} flavor the flavor of the string
     * @param {String=} context the context of the string
     * @param {String=} sourceHash the sourceHash of the string
     * @static
     * @return {String} a hash key
     */
    static hashKey(project?: string | undefined, locale?: string | undefined, reskey?: string | undefined, datatype?: string | undefined, flavor?: string | undefined, context?: string | undefined, sourceHash?: string | undefined): string;
    /**
     * Calculate a resource key string for this class of resource given the
     * parameters. Trailing arguments are optional (callers often omit flavor,
     * context, and sourceHash).
     *
     * @param {String=} project the project of the string
     * @param {String=} locale the locale of the string
     * @param {String=} reskey the key of the string
     * @param {String=} datatype the datatype of the string
     * @param {String=} flavor the flavor of the string
     * @param {String=} context the context of the string
     * @param {String=} sourceHash the sourceHash of the string
     * @static
     * @return {String} a hash key
     */
    static cleanHashKey(project?: string | undefined, locale?: string | undefined, reskey?: string | undefined, datatype?: string | undefined, flavor?: string | undefined, context?: string | undefined, sourceHash?: string | undefined): string;
    /**
     * Construct a new ResourceString instance. The props may contain any
     * of properties from the Resource constructor and additionally,
     * these properties:
     *
     * <ul>
     * <li>source {String} - the source string associated with this key
     * </ul>
     *
     * @constructor
     * @param {Object} props properties of the string, as defined above
     */
    constructor(props: any);
    sourceLocale: any;
    /**
     * Set the source string written in the source
     * locale of this resource string.
     *
     * @param {String} str the source string
     */
    setSource(str: string): void;
    /**
     * Set the target string of this resource.
     *
     * @param {String} str the target string
     */
    setTarget(str: string): void;
    /**
     * Return the number of strings in this resource.
     *
     * @returns {number} the number of strings in this resource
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
     * Return true if the other resource contains the exact same resource as
     * the current one. All fields must match.
     *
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
     * this resource to the given locale, but cleaned
     *
     * @param {String} locale a locale spec of the desired translation
     * @return {String} a unique hash key for this resource's string
     */
    cleanHashKeyForTranslation(locale: string): string;
    /**
     * Check if the given resource is an instance of the current
     * resource.
     *
     * @override
     * @param {Resource} a resource to check
     * @returns {boolean} true if this is an instance of
     * the current resource, false otherwise.
     */
    override isInstance(resource: any): boolean;
}
declare namespace ResourceString {
    let resClass: string;
}
import Resource from "./Resource.js";
