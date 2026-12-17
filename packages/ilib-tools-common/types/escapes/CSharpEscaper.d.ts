export default CSharpEscaper;
/**
 * @class Escaper for CSharp
 */
declare class CSharpEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - csharp (default): single or double-quoted strings
     * - csharp-raw: csharp multi-line strings like """foo"""
     * - csharp-verbatim: csharp raw strings like @"foo"
     *
     * @param {string} style the style to use for escaping
     * @constructor
     * @throws {Error} if the style is not supported
     */
    constructor(style: string);
    style: any;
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
