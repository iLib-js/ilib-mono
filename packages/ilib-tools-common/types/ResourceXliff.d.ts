export default ResourceXliff;
/**
 * @class a class that represents resources as an xliff file.
 */
declare class ResourceXliff {
    /**
     * Construct a new resource xliff instance. Operation of the instance
     * is controlled via the options. The options may be undefined, which represents a new,
     * clean Xliff instance.
     *
     * @constructor
     * @param {Object|undefined} options options to
     * initialize the file, or undefined for a new empty file
     * @param {string} [options.path] the path to the xliff file on disk
     * @param {string} [options.tool-id] the id of the tool that saved this xliff file
     * @param {string} [options.tool-name] the full name of the tool that saved this xliff file
     * @param {string} [options.tool-version] the version of the tool that save this xliff file
     * @param {string} [options.tool-company] the name of the company that made this tool
     * @param {string} [options.copyright] a copyright notice that you would like included into the xliff file
     * @param {string} [options.sourceLocale] specify the default source locale if a resource doesn't have a locale itself
     * @param {string} [options.allowDups] allow duplicate resources in the xliff. By default, dups are
     * filtered out. This option allows you to have trans-units that represent instances of the
     * same resource in the file with different metadata. For example, two instances of a
     * resource may have different comments which may both be useful to translators or
     * two instances of the same resource may have been extracted from different source files.
     * @param {string} [options.version] The version of xliff that will be produced by this instance. This
     * may be either "1.2" or "2.0"
     * @param {Xliff} [options.xliff] The xliff instance to use for this resource xliff instance.
    */
    constructor(options: any | undefined);
    "tool-id": any;
    "tool-name": any;
    "tool-version": any;
    "tool-company": any;
    copyright: any;
    path: any;
    sourceLocale: any;
    project: any;
    allowDups: any;
    style: any;
    version: any;
    xliff: any;
    ts: TranslationSet;
    /**
     * Convert a resource into one or more translation units.
     *
     * @private
     * @param {Resource} res the resource to convert
     * @returns {Array.<TranslationUnit>} an array of translation units
     * that represent the resource
     */
    private convertResource;
    /**
     * Convert a translation unit to a new loctool resource.
     *
     * @private
     * @param {TranslationUnit} tu the translation to convert
     * @return {Resource} the corresponding resource
     */
    private convertTransUnit;
    getPath(): any;
    setPath(newPath: any): void;
    /**
     * Parse the given xml and convert it into a set of resources.
     *
     * @param {string} xml the contents of the xliff file to parse
     * @returns {TranslationSet} the translation set that represents
     * the resources in the xliff file
     */
    parse(xml: string): TranslationSet;
    getResources(criteria: any): Resource[];
    addResource(res: any): void;
    getText(): any;
    /**
     * Return the number of lines in the xml representation of this file.
     *
     * @returns {Number} the number of lines in the xml
     */
    getLines(): number;
    /**
     * Return the number of resources in this resource xliff file.
     * @returns {Number} the number of resources in this file
     */
    size(): number;
    /**
     * Get the version number of this file. Currently, it only supports
     * xliff v1.2 and v2.0.
     * @returns {String} the version number of the file
     */
    getVersion(): string;
}
import TranslationSet from './TranslationSet.js';
