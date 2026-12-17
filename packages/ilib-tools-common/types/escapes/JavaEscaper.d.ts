export default JavaEscaper;
/**
 * @class Escaper for Java and Kotlin
 */
declare class JavaEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - java: single or double-quoted strings
     * - java-raw: raw strings like """foo"""
     * - kotlin: regular single or double-quoted strings
     * - kotlin-raw: Kotlin raw strings like """foo"""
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
