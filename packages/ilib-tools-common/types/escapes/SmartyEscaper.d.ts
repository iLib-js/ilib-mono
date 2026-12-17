export default SmartyEscaper;
/**
 * @class Escaper for Smarty
 */
declare class SmartyEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - smarty (default): double-quoted strings
     * - smarty-double: double-quoted strings
     * - smarty-single: single-quoted strings
     *
     * @param {string} style the style to use for escaping
     * @constructor
     * @throws {Error} if the style is not supported
     */
    constructor(style: string);
    regexName: string;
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
