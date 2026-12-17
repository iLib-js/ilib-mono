export default TranslationUnit;
/**
 * @class Represent a translation unit. A translation unit is
 * a segment in the source language, along with one or
 * more variants, which are translations to various
 * target languages. A translation unit may contain more
 * than one translation for a particular locale, as there
 * are sometimes more than one translation for a particular
 * phrase in the source language, depending on the context.
 */
declare class TranslationUnit {
    /**
     * Create a new translation unit.
     *
     * The options may be undefined, which represents
     * a new, clean TranslationUnit instance. The options object may also
     * be an object with the following properties:
     *
     * <ul>
     * <li><i>source</i> - source text for this unit (required)
     * <li><i>sourceLocale</i> - the source locale spec for this unit (required)
     * <li><i>target</i> - target text for this unit (optional)
     * <li><i>targetLocale</i> - the target locale spec for this unit (optional)
     * <li><i>key</i> - the unique resource key for this translation unit (required)
     * <li><i>file</i> - path to the original source code file that contains the
     * source text of this translation unit (required)
     * <li><i>project</i> - the project that this string/unit is part of
     * <li><i>resType</i> - type of this resource (string, array, plural) (optional)
     * <li><i>state</i> - the state of the current unit (optional)
     * <li><i>comment</i> - the translator's comment for this unit (optional)
     * <li><i>datatype</i> - the source of the data of this unit (optional)
     * <li><i>flavor</i> - the flavor that this string comes from (optional)
     * <li><i>location</i> - the location information where this string is encoded in the file
     * <li><i>translate</i> - flag that tells whether to translate this unit (optional)
     * </ul>
     *
     * If the required properties are not given, the constructor throws an exception.<p>
     *
     * For newly extracted strings, there is no target text yet. There must be a target
     * locale for the translators to use when creating new target text, however. This
     * means that there may be multiple translation units in a file with the same
     * source locale and no target text, but different target locales.
     *
     * @param {Object} options options for this unit
     */
    constructor(options: any);
    variants: any[];
    variantHash: {};
    properties: {};
    /**
     * Clone the current unit and return the clone.
     * @returns {TranslationUnit} a clone of the current unit.
     */
    clone(): TranslationUnit;
    /**
     * Return a unique hash key for this translation unit. The
     * hash key is calculated from the source string and locale
     * and does not depend on the properties or variants in
     * the unit.
     *
     * @returns {string} the unique hash key
     */
    hashKey(): string;
    /**
     * Return the list of variants for this translation unit. If the locale
     * parameter is specified, only return the variants for the given locale.
     *
     * @param {String|undefined} locale the locale to find
     * @returns {Array.<TranslationVariant>} the variants for
     * this translation unit
     */
    getVariants(locale: string | undefined): Array<TranslationVariant>;
    /**
     * Add a single variant to this translation unit. This variant
     * is only added if it is unique in this translation unit. That is,
     * No other variant exists in this unit with the same locale and
     * string.
     *
     * @param {TranslationVariant} variant the variant to add
     */
    addVariant(variant: TranslationVariant): void;
    /**
     * Add an array of variants to this translation unit. This only
     * adds a variant if it is unique. That is, the unit is not
     * added if the locale and string are the same as an existing
     * variant.
     *
     * @param {Array.<TranslationVariant>} variants the array of variants to add
     */
    addVariants(variants: Array<TranslationVariant>): void;
    /**
     * Return the list of properties and their values for this translation unit.
     * @returns {Object} an object mapping properties to values
     */
    getProperties(): any;
    /**
     * Add a property to this translation unit.
     * @param {Object} properties an object that maps properties to values
     */
    addProperties(properties: any): void;
}
import TranslationVariant from './TranslationVariant.js';
