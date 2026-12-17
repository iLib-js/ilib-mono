export default PythonEscaper;
/**
 * @class Escaper for Python
 */
declare class PythonEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - python (default): single or double-quoted strings
     * - python-raw: python raw strings like r"foo"
     * - python-byte: python byte strings like b"foo"
     * - python-multi: python multi-line strings like """foo"""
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
