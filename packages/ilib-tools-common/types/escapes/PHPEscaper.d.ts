export default PHPEscaper;
/**
 * @class Escaper for PHP
 */
declare class PHPEscaper extends Escaper {
    /**
     * Can support the following styles:
     * - php (default): double-quoted strings
     * - php-double: double-quoted strings
     * - php-single: single-quoted strings
     * - php-heredoc: heredoc strings
     * - php-nowdoc: nowdoc strings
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
