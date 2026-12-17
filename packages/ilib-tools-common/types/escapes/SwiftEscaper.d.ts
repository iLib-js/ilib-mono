export default SwiftEscaper;
/**
 * @class Escaper for Swift
 */
declare class SwiftEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - swift (default): single or double-quoted strings
     * - swift-multi: swift multi-line strings like """foo"""
     * - swift-extended: swift raw strings like #"foo"#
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
