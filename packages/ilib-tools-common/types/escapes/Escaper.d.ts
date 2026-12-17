export default Escaper;
/**
 * A class that escapes and unescapes strings.
 * @abstract
 */
declare class Escaper {
    /**
     * Create a new escaper instance.
     * @param {Object} style the style object to use to determine how to escape
     * @constructor
     */
    constructor(style: any);
    /**
     * The style to use to determine how to escape
     * @type {string}
     */
    style: string;
    /**
     * The unique name of the escaper instance
     * @type {string}
     */
    name: string;
    /**
     * A short description of this escaper instance
     * @type {string}
     */
    description: string;
    /**
     * Get the style object for this escaper.
     *
     * @returns {Object} the style object for this escaper
     */
    getStyle(): any;
    /**
     * Get the name of this escaper.
     *
     * @returns {String} the name of this escaper
     */
    getName(): string;
    /**
     * Get a short description of this escaper.
     *
     * @returns {String} the description of this escaper
     */
    getDescription(): string;
    /**
     * Escape the given string for the given style. The escaped string is what
     * the programming language would use in source code.
     *
     * @abstract
     * @param {String} str the string to escape
     * @returns {String} the escaped string
     */
    escape(string: any): string;
    /**
     * Unescape the given string for the given style. The unescaped
     * string is what the programming language would use in memory as it is running.
     *
     * @abstract
     * @param {String} str the string to unescape
     * @returns {String} the unescaped string
     */
    unescape(string: any): string;
}
