export default escaperFactory;
/**
 * Return an Escaper instance for the given style. The style must be one of the
 * following:
 * <ul>
 * <li>cpp - escape for C++ regular strings</li>
 * <li>cpp-char - escape for C++ character literals</li>
 * <li>cpp-raw - escape for C++ raw strings</li>
 * <li>cpp-wide - escape for C++ wide strings</li>
 * <li>cpp-utf8 - escape for C++ UTF-8 strings</li>
 * <li>cpp-utf16 - escape for C++ UTF-16 strings</li>
 * <li>cpp-utf32 - escape for C++ UTF-32 strings</li>
 * <li>csharp - escape for C#</li>
 * <li>csharp-raw - escape for C# raw strings</li>
 * <li>csharp-verbatim - escape for C# verbatim strings</li>
 * <li>java - escape for Java</li>
 * <li>java-raw - escape for JSON raw strings</li>
 * <li>js - escape for JavaScript</li>
 * <li>javascript-template - escape for JavaScript template strings</li>
 * <li>json - escape for JSON</li>
 * <li>kotlin - escape for Kotlin</li>
 * <li>kotlin-raw - escape for Kotlin raw strings</li>
 * <li>php - escape for PHP (default, same as php-double)</li>
 * <li>php-double - escape for double-quoted PHP strings</li>
 * <li>php-single - escape for single-quoted PHP strings</li>
 * <li>php-heredoc - escape for PHP heredoc strings</li>
 * <li>php-nowdoc - escape for PHP nowdoc strings</li>
 * <li>python - escape for Python regular strings (default)</li>
 * <li>python-raw - escape for Python raw strings</li>
 * <li>python-byte - escape for Python byte strings</li>
 * <li>python-multi - escape for Python multi-line strings</li>
 * <li>regexp - escape for regular expressions</li>
 * <li>scala - escape for Scala regular strings</li>
 * <li>scala-raw - escape for Scala raw strings</li>
 * <li>scala-triple - escape for Scala triple-quoted strings</li>
 * <li>scala-char - escape for Scala character literals</li>
 * <li>smarty - escape for Smarty templates (default, same as smarty-double)</li>
 * <li>smarty-double - escape for double-quoted Smarty strings</li>
 * <li>smarty-single - escape for single-quoted Smarty strings</li>
 * <li>swift - escape for regular Swift strings</li>
 * <li>swift-multi - escape for Swift multi-line strings</li>
 * <li>swift-extended - escape for Swift extended strings</li>
 * <li>uri - escape for URLs and URIs</li>
 * <li>xml - escape for XML text, including HTML</li>
 * <li>xml-attr - escape for XML attributes, including HTML</li>
 * </ul>
 * @param {string} style the style to use to determine how to escape
 * @returns {Escaper} a new Escaper instance, or undefined if the style
 * is not recognized
 */
declare function escaperFactory(style: string): Escaper;
