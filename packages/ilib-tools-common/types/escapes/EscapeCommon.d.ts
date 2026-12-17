/**
 * Unescape a string that has sequences like \uXXXX
 * @param {string} string the string to unescape
 * @returns {string} the unescaped string
 * @static
 */
export function unescapeUnicode(string: string): string;
/**
 * Unescape a string that has sequences like \u{XXXXX}
 * @param {string} string the string to unescape
 * @returns {string} the unescaped string
 * @static
 */
export function unescapeUnicodeWithBrackets(string: string): string;
/**
 * Unescape a string that has sequences like \U000XXXXXX
 * @param {string} string the string to unescape
 * @returns {string} the unescaped string
 * @static
 */
export function unescapeUnicodeExtended(string: string): string;
/**
 * Unescape a string that has hexadecimal escape sequences in it
 * of the form \xXX.
 *
 * @param {string} string the string to escape
 * @returns {string} the escaped string
 * @static
 */
export function unescapeHex(string: string): string;
/**
 * Unescape a string that has octal escape sequences in it of the form \XXX.
 *
 * @param {string} string the string to escape
 * @returns {string} the escaped string
 * @static
 */
export function unescapeOctal(string: string): string;
/**
 * Convert all code points above U+00FF and below U+10000
 * to \uXXXX form.
 *
 * @param {string} string the string to unescape
 * @returns {string} the unescaped string
 * @static
 */
export function escapeUnicode(string: string): string;
/**
 * Convert all code points above U+FFFF to \uXXXXX form.
 *
 * @param {string} string the string to unescape
 * @returns {string} the unescaped string
 * @static
 */
export function escapeUnicodeAstral(string: string): string;
/**
 * Convert all code points above U+FFFF to \u{XXXXX} form
 *
 * @param {string} string the string to escape
 * @returns {string} the escaped string
 * @static
 */
export function escapeUnicodeWithBrackets(string: string): string;
/**
 * Convert all code points above U+FFFF to \U000XXXXXX form
 *
 * @param {string} string the string to escape
 * @returns {string} the escaped string
 * @static
 */
export function escapeUnicodeExtended(string: string): string;
/**
 * Convert all code points above U+00FF as \uXXXX and
 * all code points above U+FFFF as surrogate pairs in that
 * same format.
 *
 * @param {string} string the string to escape
 * @returns {string} the escaped string
 * @static
 */
export function escapeUnicodeAsSurrogatePairs(string: string): string;
/**
 * Escape a string so that it has hexadecimal escape sequences
 * in it instead of the characters themselves. This function
 * will only convert characters from U+0000 to U+001F. The rest
 * of the characters will be left alone. If you have characters
 * that are less than U+001F that have special escape sequences
 * in the target programming language, you should escape them
 * first before calling this function.
 *
 * @param {string} string the string to escape
 * @returns {string} the escaped string
 * @static
 */
export function escapeHex(string: string): string;
/**
 * Escape a string according to the rules given.
 * @param {string} string the string to escape
 * @param {object} rules the rules to use for escaping
 * @returns {string} the escaped string
 */
export function escapeRules(string: string, rules: object): string;
/**
 * Unescape a string according to the rules given.
 * @param {string} string the string to unescape
 * @param {object} rules the rules to use for unescaping
 * @returns {string} the unescaped string
 */
export function unescapeRules(string: string, rules: object): string;
/**
 * Remove leading whitespace from each line of a string.
 * This is used for things like "raw" strings
 * to remove the leading whitespace that is used to align
 * and indent the contents of the string with the rest of
 * the code.
 *
 * @param {string} string the string to unindent
 * @returns {string} the unindented string
 */
export function unindent(string: string): string;
export const escapeRegexes: {
    csharp: {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\a": string;
            "\\\\b": string;
            "\\\\e": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\0": string;
            "\u0007": string;
            "\b": string;
            "\u001B": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\v": string;
        };
    };
    "csharp-verbatim": {
        unescape: {
            '""': string;
        };
        escape: {
            '"': string;
        };
    };
    "csharp-raw": {
        unescape: {};
        escape: {};
    };
    cpp: {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\a": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\0": string;
            "\u0007": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\v": string;
        };
    };
    "cpp-char": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            "\\\\0": string;
            "\\\\a": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            "^'": string;
            "([^\\\\])'": string;
            "\0": string;
            "\u0007": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\v": string;
        };
    };
    "cpp-raw": {
        unescape: {};
        escape: {};
    };
    "cpp-wide": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\a": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\0": string;
            "\u0007": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\v": string;
        };
    };
    "cpp-utf8": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\a": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\0": string;
            "\u0007": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\v": string;
        };
    };
    "cpp-utf16": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\a": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\0": string;
            "\u0007": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\v": string;
        };
    };
    "cpp-utf32": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\a": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\0": string;
            "\u0007": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\v": string;
        };
    };
    java: {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
        };
    };
    "java-raw": {
        unescape: {
            "\\\\\\\\n": string;
            "\\\\\\n": string;
        };
        escape: {};
    };
    js: {
        unescape: {
            "\\\\\\\\n": string;
            "\\\\\\n": string;
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
        };
        escape: {
            "\\\\": string;
            "'": string;
            '"': string;
            "\0": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\v": string;
        };
    };
    "js-template": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\v": string;
            "\\\\`": string;
        };
        escape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "\\0": string;
            "\b": string;
            "\f": string;
            "\r": string;
            "\t": string;
            "\v": string;
            "`": string;
        };
    };
    "php-double": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\\\$": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\e": string;
            "\\\\f": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "\\$": string;
            "\\n": string;
            "\\r": string;
            "\\t": string;
            "\u001B": string;
            "\\f": string;
            "\\v": string;
        };
    };
    "php-single": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            "'": string;
        };
    };
    "php-heredoc": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "\\\\\\$": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\e": string;
            "\\\\f": string;
            "\\\\v": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            "\\$": string;
            "\\n": string;
            "\\r": string;
            "\\t": string;
            "\u001B": string;
            "\\f": string;
            "\\v": string;
        };
    };
    "php-nowdoc": {
        unescape: {};
        escape: {};
    };
    python: {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\v": string;
            "\\\\a": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\\n": string;
            "\\r": string;
            "\\t": string;
            "\b": string;
            "\\f": string;
            "\\v": string;
            "\u0007": string;
        };
    };
    "python-raw": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            "'": string;
        };
    };
    "python-byte": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            "'": string;
        };
    };
    "python-multi": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\v": string;
            "\\\\a": string;
        };
        escape: {
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "\\n": string;
            "\\r": string;
            "\\t": string;
            "\b": string;
            "\\f": string;
            "\\v": string;
            "\u0007": string;
        };
    };
    scala: {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
        };
    };
    "scala-raw": {
        unescape: {};
        escape: {};
    };
    "scala-triple": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\n": string;
            "\r": string;
            "\t": string;
        };
    };
    "scala-char": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            "^'": string;
            "([^\\\\])'": string;
            "\b": string;
            "\f": string;
            "\n": string;
            "\r": string;
            "\t": string;
        };
    };
    swift: {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
            '^"': string;
            '([^\\\\])"': string;
            "^'": string;
            "([^\\\\])'": string;
            "\\x00": string;
            "\n": string;
            "\r": string;
            "\t": string;
        };
    };
    "swift-multi": {
        unescape: {
            "^\\\\\\\\": string;
            "([^\\\\])\\\\\\\\": string;
            "^\\\\'": string;
            "([^\\\\])\\\\'": string;
            '^\\\\"': string;
            '([^\\\\])\\\\"': string;
            "\\\\0": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\\n": string;
        };
        escape: {
            "^\\\\": string;
            "([^\\\\])\\\\": string;
        };
    };
    "swift-extended": {
        unescape: {
            "^\\\\#+\\\\": string;
            "([^\\\\])\\\\#+\\\\": string;
            "^\\\\#+'": string;
            "([^\\\\])\\\\#+'": string;
            '^\\\\#+"': string;
            '([^\\\\])\\\\#+"': string;
            "\\\\#+0": string;
            "\\\\#+n": string;
            "\\\\#+r": string;
            "\\\\#+t": string;
            "\\\\#+\n": string;
        };
        escape: {};
    };
    xml: {
        unescape: {
            "&lt;": string;
            "&gt;": string;
            "&quot;": string;
            "&apos;": string;
            "&amp;": string;
        };
        escape: {
            "&": string;
            "<": string;
            ">": string;
            "\"": string;
            "'": string;
        };
    };
    "xml-attr": {
        unescape: {
            "&lt;": string;
            "&gt;": string;
            "&quot;": string;
            "&apos;": string;
            "&amp;": string;
            "\\\\n": string;
            "\\\\r": string;
            "\\\\t": string;
            "\\\\b": string;
            "\\\\f": string;
            "\\\\v": string;
        };
        escape: {
            "&": string;
            "<": string;
            ">": string;
            "\"": string;
            "'": string;
            "\n": string;
            "\r": string;
            "\t": string;
            "\b": string;
            "\f": string;
            "\v": string;
        };
    };
};
