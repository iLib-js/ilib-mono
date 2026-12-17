export default JavascriptEscaper;
/**
 * @class Escaper for JavaScript
 */
declare class JavascriptEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - js: single or double-quoted strings
     * - js-template: JS template strings like `foo`
     *
     * @param {string} style the style to use for escaping
     * @constructor
     * @throws {Error} if the style is not supported
     */
    constructor(style: string);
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
