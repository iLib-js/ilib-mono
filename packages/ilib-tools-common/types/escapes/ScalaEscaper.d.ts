export default ScalaEscaper;
/**
 * @class Escaper for Scala
 */
declare class ScalaEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - scala: single or double-quoted strings
     * - scala-raw: raw strings like raw"foo"
     * - scala-triple: triple-quoted strings like """foo"""
     * - scala-char: character literals like 'a'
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
