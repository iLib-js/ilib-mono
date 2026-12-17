/**
 * Clean a string for matching against other strings by removing
 * differences that are inconsequential for translation.
 *
 * @param {String} str string to clean
 * @returns {String} the cleaned string
 */
export function cleanString(str: string): string;
/**
 * Is an empty object or not
 * @param {Object} obj object to test
 * @returns {Boolean} true if there are no properties, false otherwise
 */
export function isEmpty(obj: any): boolean;
/**
 * Format a string template with locale-related parameters.
 *
 * This function substitutes locale-related placeholders in a template string
 * without treating the string as a file path (no path normalization).
 * This is useful for formatting headers, footers, or other strings that
 * contain locale placeholders but should not be treated as file paths.
 *
 * This function recognizes and replaces the following strings in
 * templates:
 * - [locale] the full BCP-47 locale specification for the target locale
 *   eg. "zh-Hans-CN" -> "zh-Hans-CN"
 * - [language] the language portion of the full locale
 *   eg. "zh-Hans-CN" -> "zh"
 * - [script] the script portion of the full locale
 *   eg. "zh-Hans-CN" -> "Hans"
 * - [region] the region portion of the full locale
 *   eg. "zh-Hans-CN" -> "CN"
 * - [localeDir] the full locale where each portion of the locale
 *   is a directory in this order: [langage], [script], [region].
 *   eg, "zh-Hans-CN" -> "zh/Hans/CN", but "en" -> "en".
 * - [localeUnder] the full BCP-47 locale specification, but using
 *   underscores to separate the locale parts instead of dashes.
 *   eg. "zh-Hans-CN" -> "zh_Hans_CN"
 * - [localeLower] the full BCP-47 locale specification, but makes
 *   all locale parts lowercased.
 *   eg. "zh-Hans-CN" -> "zh-hans-cn"
 *
 * Unknown keywords are preserved in the output unchanged.
 *
 * @param {string} template the template string to format
 * @param {string|Object} locale the locale specifier, either as a string
 *   or as a Locale object
 * @returns {string} the formatted string with locale placeholders replaced
 */
export function formatLocaleParams(template: string, locale: string | any): string;
/**
 * Format a file path using a path template and parameters.
 *
 * This function is used to generate an output file path for a given
 * source file path and a locale specifier.
 * The template replaces strings in square brackets with special values,
 * and keeps any characters intact that are not in square brackets.
 * This function recognizes and replaces the following strings in
 * templates:
 * - [dir] the original directory where the source file
 *   came from. This is given as a directory that is relative
 *   to the root of the project. eg. "foo/bar/strings.json" -> "foo/bar"
 * - [filename] the file name of the source file.
 *   eg. "foo/bar/strings.json" -> "strings.json"
 * - [basename] the basename of the source file without any extension
 *   eg. "foo/bar/strings.json" -> "strings"
 * - [extension] the extension part of the file name of the source file.
 *   etc. "foo/bar/strings.json" -> "json"
 * - [locale] the full BCP-47 locale specification for the target locale
 *   eg. "zh-Hans-CN" -> "zh-Hans-CN"
 * - [language] the language portion of the full locale
 *   eg. "zh-Hans-CN" -> "zh"
 * - [script] the script portion of the full locale
 *   eg. "zh-Hans-CN" -> "Hans"
 * - [region] the region portion of the full locale
 *   eg. "zh-Hans-CN" -> "CN"
 * - [localeDir] the full locale where each portion of the locale
 *   is a directory in this order: [langage], [script], [region].
 *   eg, "zh-Hans-CN" -> "zh/Hans/CN", but "en" -> "en".
 * - [localeUnder] the full BCP-47 locale specification, but using
 *   underscores to separate the locale parts instead of dashes.
 *   eg. "zh-Hans-CN" -> "zh_Hans_CN"
 * - [localeLower] the full BCP-47 locale specification, but makes
 *   all locale parts lowercased.
 *   eg. "zh-Hans-CN" -> "zh-hans-cn"
 *
 * @param {string} template the path template string
 * @param {Object} parameters an object containing:
 * @param {string} parameters.sourcepath the path to the source file, relative to the
 *     root of the project (used when path parts are not provided)
 * @param {string} parameters.locale the locale for the output file path
 * @param {string} parameters.resourceDir optional resource directory to substitute
 *     for [resourceDir] in the template
 * @param {string} parameters.dir optional pre-parsed directory (e.g. from parsePath)
 * @param {string} parameters.basename optional pre-parsed basename without extension
 * @param {string} parameters.extension optional pre-parsed file extension
 * @param {string} parameters.filename optional pre-parsed filename (basename + extension)
 *     When any of dir, basename, extension, or filename are provided, they are used
 *     instead of deriving from sourcepath. This allows using parsePath output directly.
 * @returns {string} the formatted file path
 */
export function formatPath(template: string, parameters: {
    sourcepath: string;
    locale: string;
    resourceDir: string;
    dir: string;
    basename: string;
    extension: string;
    filename: string;
}): string;
/**
 * Parse a path according to the given template, and return the parts.
 * The parts can be any of the fields mentioned in the {@link formatPath}
 * documentation. If the template does not match, fills dir, basename, extension
 * from the path. When sourceLocale is provided and no locale is in the path,
 * fills locale, language, script, region from the source locale.
 *
 * @param {String} template the ilib template for matching against the path
 * @param {String} pathname the path name to match against the template
 * @param {String} sourceLocale optional; when no locale in path, use this to fill locale parts
 * @returns {Object} an object mapping the fields to their values in the pathname
 */
export function parsePath(template: string, pathname: string, sourceLocale: string): any;
/**
 * Return a locale encoded in the path using template to parse that path.
 * See {#formatPath} for the full description of the syntax of the template.
 * @param {String} template template for the output file
 * @param {String} pathname path to the source file
 * @returns {String} the locale within the path, or undefined if no locale found
 */
export function getLocaleFromPath(template: string, pathname: string): string;
export function makeDirs(path: any): void;
/**
 * Return true if the string still contains some text after removing all HTML tags and entities.
 * @param {string} str the string to check
 * @returns {boolean} true if there is text left over, and false otherwise
 */
export function containsActualText(str: string): boolean;
/**
 * Recursively visit every node in an object and call the visitor on any
 * primitive values.
 * @param {*} object any object, arrary, or primitive
 * @param {Function(*)} visitor function to call on any primitive
 * @returns {*} the same type as the original object, but with every
 * primitive processed by the visitor function
 */
export function objectMap(object: any, visitor: any): any;
/**
 * Return a standard hash of the given source string.
 *
 * @param {String} source the source string as extracted from the
 * source code, unmodified
 * @returns {String} the hash key
 */
export function hashKey(source: string): string;
/**
 * Return the plural categories for the given language.
 * If there is no entry for the given
 * language, then the default English plural categories are returned.
 *
 * @param {string|undefined} language the ISO 639 language code to get the plural
 * categories for
 * @returns {Array} an array of strings containing the names of the plural categories
 */
export function getLanguagePluralCategories(language: string | undefined): any[];
export namespace nonBreakingTags {
    export let a: boolean;
    export let abbr: boolean;
    export let b: boolean;
    export let bdi: boolean;
    export let bdo: boolean;
    export let br: boolean;
    export let dfn: boolean;
    export let del: boolean;
    export let em: boolean;
    export let i: boolean;
    export let ins: boolean;
    export let mark: boolean;
    export let ruby: boolean;
    export let rt: boolean;
    export let span: boolean;
    export let strong: boolean;
    export let sub: boolean;
    export let sup: boolean;
    export let time: boolean;
    export let u: boolean;
    let _var: boolean;
    export { _var as var };
    export let wbr: boolean;
}
export namespace selfClosingTags {
    export let area: boolean;
    export let base: boolean;
    let bdi_1: boolean;
    export { bdi_1 as bdi };
    let bdo_1: boolean;
    export { bdo_1 as bdo };
    let br_1: boolean;
    export { br_1 as br };
    export let embed: boolean;
    export let hr: boolean;
    export let img: boolean;
    export let input: boolean;
    export let link: boolean;
    export let option: boolean;
    export let param: boolean;
    export let source: boolean;
    export let track: boolean;
}
export namespace ignoreTags {
    let code: boolean;
    let output: boolean;
    let samp: boolean;
    let script: boolean;
    let style: boolean;
}
/**
 * List of html5 tags and their attributes that contain localizable strings.
 * The "*" indicates it applies to the given attributes on every tag.
 * Also added ARIA attributes to localize for accessibility. For more details,
 * see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/
 */
export const localizableAttributes: {
    area: {
        alt: boolean;
    };
    img: {
        alt: boolean;
    };
    input: {
        alt: boolean;
        placeholder: boolean;
    };
    optgroup: {
        label: boolean;
    };
    option: {
        label: boolean;
    };
    textarea: {
        placeholder: boolean;
    };
    track: {
        label: boolean;
    };
    "*": {
        title: boolean;
        "aria-braillelabel": boolean;
        "aria-brailleroledescription": boolean;
        "aria-description": boolean;
        "aria-label": boolean;
        "aria-placeholder": boolean;
        "aria-roledescription": boolean;
        "aria-rowindextext": boolean;
        "aria-valuetext": boolean;
    };
};
