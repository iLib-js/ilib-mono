export default CppEscaper;
/**
 * @class Escaper for C++
 */
declare class CppEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - cpp: regular double-quoted strings
     * - cpp-char: character literals like 'a'
     * - cpp-raw: raw strings like R"(foo)"
     * - cpp-wide: wide strings like L"foo"
     * - cpp-utf8: UTF-8 strings like u8"foo"
     * - cpp-utf16: UTF-16 strings like u"foo"
     * - cpp-utf32: UTF-32 strings like U"foo"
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
