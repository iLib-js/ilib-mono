export default ResourcePlural;
/**
 * A class that models a resource that handles translations of
 * plurals.
 */
declare class ResourcePlural extends Resource {
    /**
     * Calculate a resource key string for this category of resource given the
     * parameters. All arguments are optional for call-site flexibility.
     *
     * @param {String=} project the project of the plural
     * @param {String=} context the context of the plural
     * @param {String=} locale the locale of the plural
     * @param {String=} reskey the key of the plural
     * @static
     * @return {String} a hash key
     */
    static hashKey(project?: string | undefined, context?: string | undefined, locale?: string | undefined, reskey?: string | undefined): string;
    /**
     * Construct a new instance of a plural resource.
     *
     * Hashes of strings are used in Android apps to specify translations
     * of the various categories of plurals.<p>
     *
     * The props may contain any
     * of properties from the Resource constructor and additionally,
     * these properties:
     *
     * <ul>
     * <li><i>source</i> {Object} A hash of strings that map the categories
     * to translations.
     * </ul>
     *
     * The properties of the strings hash can be any of the categories supported
     * by the Unicode CLDR data:
     *
     * <ul>
     * <li>zero
     * <li>one
     * <li>two
     * <li>few
     * <li>many
     * </ul>
     *
     * @constructor
     * @param {Object} props Any of the properties given above
     */
    constructor(props: any);
    /**
     * The names of the pivot variables for the plural or plurals in this resource.
     * @property {Array.<String>}
     * @private
     */
    private pivots;
    source: {};
    /**
     * Set the source plurals hash of this plurals resource.
     *
     * @param {Object} plurals the source hash
     */
    setSource(plurals: any): void;
    /**
     * Return the array of source strings. This method is here
     * for backwards compatilibity with the loctool plugins.
     *
     * @deprecated Use getSource() instead
     * @returns {Array.<String>} the array of source strings
     */
    getSourcePlurals(): Array<string>;
    /**
     * Return the array of target strings. This method is here
     * for backwards compatilibity with the loctool plugins.
     *
     * @deprecated Use getTarget() instead
     * @returns {Array.<String>} the array of target strings
     */
    getTargetPlurals(): Array<string>;
    /**
     * Return the array of source strings. This method is here
     * for backwards compatilibity with the loctool plugins.
     *
     * @deprecated Use getSource() instead
     * @returns {Array.<String>} the array of source strings
     */
    getSourceStrings(): Array<string>;
    /**
     * Return the array of target strings. This method is here
     * for backwards compatilibity with the loctool plugins.
     *
     * @deprecated Use getTarget() instead
     * @returns {Array.<String>} the array of target strings
     */
    getTargetStrings(): Array<string>;
    /**
     * Set the target plurals hash of this plurals resource.
     *
     * @param {Object} plurals the target hash
     */
    setTarget(plurals: any): void;
    /**
     * Return the source string of the given plural category.
     *
     * @returns {String} the source string for the given
     * plural category
     */
    getSourcePlural(pluralClass: any): string;
    /**
     * Return the target string of the given plural category.
     *
     * @returns {String} the target string for the given
     * plural category
     */
    getTargetPlural(pluralClass: any): string;
    /**
     * Return an array of names of source categories of plurals
     * that are used in this resource.
     *
     * @deprecated Use getCategories instead
     *
     * @returns {Array.<string>} an array of source categories
     */
    getClasses(): Array<string>;
    /**
     * Return an array of names of source categories of plurals
     * that are used in this resource, either in the source or
     * target.
     *
     * @returns {Array.<string>} an array of source categories
     */
    getCategories(): Array<string>;
    /**
     * Return an array of names of all possible categories
     * of plurals, even if they are not currently used in this
     * plural instance.
     *
     * @returns {Array.<string>} an array of category names
     */
    getAllValidCategories(): Array<string>;
    /**
     * Add a string with the given plural category to the source of
     * this plural resource.
     *
     * @param {String} pluralCategory the CLDR category of this string
     * @param {String} str the source string to add for the category
     */
    addSourcePlural(pluralCategory: string, str: string): void;
    /**
     * Add a string with the given plural category to the target of
     * this plural resource.
     *
     * @param {String} pluralCategory the CLDR category of this string
     * @param {String} str the target string to add for the category
     */
    addTargetPlural(pluralCategory: string, str: string): void;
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
    /**
     */
    getPivots(): any[];
}
declare namespace ResourcePlural {
    let resClass: string;
    let validPluralCategories: string[];
}
import Resource from "./Resource.js";
