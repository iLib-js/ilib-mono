export default JsonEscaper;
/**
 * @class Escaper for Java
 */
declare class JsonEscaper extends Escaper {
    /**
     * @constructor
     */
    constructor();
    /**
     * @override
     */
    override escape(string: any): string;
    /**
     * @override
     */
    override unescape(string: any): any;
}
import Escaper from './Escaper.js';
