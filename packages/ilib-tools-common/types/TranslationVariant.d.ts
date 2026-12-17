export default TranslationVariant;
/**
 * @class A class that represents a translation unit variant.
 */
declare class TranslationVariant {
    /**
     * Options may contain the following properties:
     * - locale: locale of the target string
     * - string: the translation for this locale
     *
     * @param {Object} options
     */
    constructor(options: any);
    locale: any;
    string: any;
    /**
     * Return a unique hash key for this translation unit variant. The
     * hash key is calculated from the source string and locale.
     *
     * @returns {string} the unique hash key
     */
    hashKey(): string;
}
