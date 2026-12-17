export default URIEscaper;
/**
 * @class Escaper for URIs
 */
declare class URIEscaper extends Escaper {
    /**
     * Create a new escaper instance for URIs.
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
    override unescape(string: any): string;
}
import Escaper from './Escaper.js';
