export default RegexBasedEscaper;
/**
 * @class Escaper for various string formats based on regular expressions.
 */
declare class RegexBasedEscaper extends Escaper {
    /**
     * Create a new escaper instance that escapes and unescapes strings based
     * on regular expressions.
     * @constructor
     * @param {string} style the style to use to determine how to escape
     * @throws {Error} if the style is not supported
     */
    constructor(style: string);
    escapeMap: any;
    /**
     * @override
     */
    override escape(string: any): any;
    /**
     * @override
     */
    override unescape(string: any): any;
}
import Escaper from './Escaper.js';
