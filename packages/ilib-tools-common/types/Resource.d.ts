/**
 * Array of all valid state names that can be used with Resource objects.
 * This array is sorted alphabetically and includes states from:
 * - XLIFF 2.0 standard states
 * - XLIFF 1.2 standard states
 * - Additional common states used in practice
 *
 * Custom states with "x-" prefix are also valid but not included in this array.
 *
 * @example
 * // Check if a state is valid
 * if (VALID_STATES.includes(state)) {
 *     console.log('Valid state');
 * }
 *
 * @type {string[]}
 * @since 1.19.0
 */
export const VALID_STATES: string[];
export default Resource;
/**
 * Check if a state is valid according to XLIFF 1.2 or 2.0 specification
 * or if the state is used with ilib projects.
 *
 * @param {string} state the state to validate
 * @returns {boolean} true if the state is valid, false otherwise
 * @since 1.19.0
 */
export function isValidState(state: string): boolean;
/**
 * @class Represents a resource from a resource file or
 * extracted from the code.
 * @abstract
 */
declare class Resource {
    /**
     * Construct a new Resource instance.
     * The props may contain any
     * of the following properties:
     *
     * <ul>
     * </ul>
     *
     * @constructor
     * @param {Object} props properties of the string, as defined above
     * @param {string} [props.project] the project that this resource is in
     * @param {string} [props.context] The context for this resource,
     * such as "landscape mode", or "7200dp", which differentiates it
     * from the base resource that has no special context. The default
     * if this property is not specified is undefined, meaning no
     * context.
     * @param {string} [props.sourceLocale] the locale of the source resource.
     * @param {string} [props.locale] alias for sourceLocale (legacy)
     * @param {string} [props.targetLocale] the locale of the target resource.
     * @param {string} [props.key] the unique key of this string, which should include the context
     * of the string
     * @param {string} [props.pathName] pathName to the file where the string was extracted from
     * @param {boolean} [props.autoKey] true if the key was generated based on the source text
     * @param {string} [props.state] current state of the resource (ie. "new", "translated", or "accepted")
     * @param {string} [props.id] the id of the current resource
     * @param {string} [props.comment] the comment (translator's note) of this resource
     * @param {boolean} [props.dnt] Do not translate this resource when this is set to true. Default: false
     * @param {string} [props.datatype] the type of file that this resource came from
     * @param {string} [props.sourceHash] the hash value of a source string
     * @param {string} [props.flavor] the "flavor" of this string, if any. (Android)
     * @param {Location} [props.location] the location in the file given in pathName where this this resource
     * is located
     * @param {string | undefined} [props.resfile] if this resource was extracted from a resource file, this
     * is the path to the resource file that contains this resource. This is different from the pathName
     * property, which is the path to the source file that this resource was extracted from. This property
     * is only used for resources from resource files, such as Android string.xml files or xliff files.
     * Otherwise, the property is undefined.
     * @param {Object|undefined} [props.metadata] the metadata of the resource or undefined for no metadata.
     * This can be any arbitrary object of any depth, as long as the values of properties are all static.
     * It is up to the parsers to parse this and serializers to serialize this appropriately.
    */
    constructor(props: {
        project?: string;
        context?: string;
        sourceLocale?: string;
        locale?: string;
        targetLocale?: string;
        key?: string;
        pathName?: string;
        autoKey?: boolean;
        state?: string;
        id?: string;
        comment?: string;
        dnt?: boolean;
        datatype?: string;
        sourceHash?: string;
        flavor?: string;
        location?: Location;
        resfile?: string | undefined;
        metadata?: any | undefined;
    });
    /**
     * The type of this resource instance.
     * @type {String | undefined}
     */
    resType: string | undefined;
    /**
     * The source string or strings for the resource.
     * @type {String|Array.<String>|Object}
     */
    source: string | Array<string> | any;
    /**
     * The target string or strings for the resource.
     * @type {String|Array.<String>|Object}
     */
    target: string | Array<string> | any;
    /**
     * The resource file that this resource was loaded from.
     * @type {string|undefined}
     */
    resfile: string | undefined;
    /**
     * The project that this resource is in.
     * @type {string|undefined}
     */
    project: string | undefined;
    /**
     * The source locale of this resource.
     * @type {string|undefined}
     */
    sourceLocale: string | undefined;
    /**
     * The target locale of this resource.
     * @type {string|undefined}
     */
    targetLocale: string | undefined;
    /**
     * Path to the file where this resource was extracted from.
     * @type {string}
     */
    pathName: string;
    /**
     * True when this resource has been modified since it was loaded or last cleared.
     * @type {boolean}
     */
    dirty: boolean;
    autoKey: boolean;
    context: string;
    reskey: any;
    state: string;
    id: string;
    formatted: any;
    comment: string;
    origin: any;
    dnt: boolean;
    datatype: string;
    sourceHash: string;
    localize: any;
    flavor: string;
    index: any;
    location: Location;
    metadata: any;
    instances: any[];
    /**
     * Return the project that this resource was found in.
     *
     * @returns {string} the project of this resource
     */
    getProject(): string;
    /**
     * Return the unique key of this resource.
     *
     * @returns {string} the unique key of this resource
     */
    getKey(): string;
    /**
     * Return the source string or strings for this resource.
     *
     * @returns {String|Array.<String>|Object} the source string or
     * strings of this resource
     */
    getSource(): string | Array<string> | any;
    /**
     * Return the target string or strings for this resource.
     *
     * @returns {String|Array.<String>|Object|undefined} the source string or
     * strings of this resource
     */
    getTarget(): string | Array<string> | any | undefined;
    /**
     * Return the resource type of this resource. This is one of
     * string, array, or plural.
     *
     * @returns {string} the resource type of this resource
     */
    getType(): string;
    /**
     * Return the data type of this resource.
     *
     * @returns {string} the data type of this resource
     */
    getDataType(): string;
    /**
     * Return true if the key of this resource was automatically generated,
     * and false if it was an explicit key.
     *
     * @returns {boolean} true if the key of this string was auto generated,
     * false otherwise
     */
    getAutoKey(): boolean;
    /**
     * Return the context of this resource, or undefined if there
     * is no context.
     * @returns {String|undefined} the context of this resource, or undefined if there
     * is no context.
     */
    getContext(): string | undefined;
    /**
    * Get the metadata of this resource.
    *
    * @returns {Object|undefined} the metadata of this resource.
    */
    getMetadata(): any | undefined;
    /**
    * Set the metadata of this resource.
    * @param {Object|undefined} data the metadata of this resource.
    */
    setMetadata(data: any | undefined): void;
    /**
     * Return the source locale of this resource, or undefined if there
     * is no context or the locale is the same as the project's source locale.
     * @returns {String|undefined} the locale of this resource, or undefined if there
     * is no locale.
     */
    getSourceLocale(): string | undefined;
    /**
     * Set the source locale of this resource.
     * @param {string} locale the source locale of this resource
     */
    setSourceLocale(locale: string): void;
    /**
     * Return the target locale of this resource, or undefined if the resource
     * is a source-only resource.
     * @returns {String|undefined} the locale of this resource, or undefined if there
     * is no locale.
     */
    getTargetLocale(): string | undefined;
    /**
     * Set the target locale of this resource.
     * @param {string} locale the target locale of this resource
     */
    setTargetLocale(locale: string): void;
    /**
     * Return the state of this resource. This is a string that gives the
     * stage of life of this resource. Currently, it can be one of "new",
     * "translated", or "accepted".
     *
     * @returns {string} the state of this resource
     */
    getState(): string;
    /**
    * Sets the hash value for the source of this resource.
    *
    * @param {string} hashValue the hash value to set for this resource.
    */
    setSourceHash(hashValue: string): void;
    /**
    * Returns the hash value for the source of this resource.
    *
    * @returns {string|undefined} the hash value of this resource.
    */
    getSourceHash(): string | undefined;
    /**
     * Set the project of this resource. This is a string that gives the
     * id of the project for this resource.
     *
     * @param {string} project the project name to set for this resource
     */
    setProject(project: string): void;
    /**
     * Set the state of this resource. This is a string that gives the
     * stage of life of this resource. Currently, it can be one of "new",
     * "translated", or "accepted".
     *
     * @param {string} state the state of this resource
     * @throws {Error} if the state is invalid
     */
    setState(state: string): void;
    /**
     * Return the original path to the file from which this resource was
     * originally extracted.
     *
     * @returns {string} the path to the file containing this resource
     */
    getPath(): string;
    /**
     * Return the translator's comment for this resource if there is
     * one, or undefined if not.
     *
     * @returns {String|undefined} the translator's comment for this resource
     * if the engineer put one in the code
     */
    getComment(): string | undefined;
    /**
     * Set the translator's comment for this resource.
     *
     * @param {String|undefined} comment the translator's comment to set. Use
     * undefined to clear the comment
     */
    setComment(comment: string | undefined): void;
    /**
     * Get the "do not translate" flag for this resource.
     *
     * @returns {boolean} true means that the current resource should not
     * be translated, and false means it will be translated.
     */
    getDNT(): boolean;
    /**
     * Set the "do not translate" flag for this resource.
     *
     * @param {boolean} flag set the dnt flag to this value
     */
    setDNT(flag: boolean): void;
    /**
     * Return the database id if this resource has previously been saved in the
     * database.
     *
     * @returns {number|undefined} the database id if this resource has previously
     * been saved in the database, or undefined if it is has not
     */
    getId(): number | undefined;
    /**
     * Return the origin of this resource. The origin may be either the string
     * "source" or "target". Source origin resources are ones that are extracted
     * from the source code, whereas target ones are translations from the
     * translators.
     *
     * @returns {string} the origin of this resource
     */
    getOrigin(): string;
    /**
     * Return the localize flag of this resource.
     * This flag indicates whether we should look up a translation for this resource.
     * When false, we should simply substitute the source back
     *
     * @returns {Boolean} the localize flag of this resource
     */
    getLocalize(): boolean;
    /**
     * Return the name of the flavor for this resource, or undefined
     * for the "main" or default flavor.
     *
     *  @return {String|undefined} the name of the flavor for this
     *  resource or undefined for the main or default flavor
     */
    getFlavor(): string | undefined;
    /**
     * Return the path to the resource file that contains this resource.
     * This is different from the pathName property, which is the path to
     * the source file that this resource was extracted from. This property
     * is only used for resources from resource files, such as Android
     * string.xml files or xliff files. Otherwise, the property is undefined.
     *
     * @returns {string|undefined} the path to the resource file that contains
     * this resource, or undefined if this resource was not extracted from
     * a resource file
     */
    getResFile(): string | undefined;
    /**
     * Return true if the other resource represents the same resource as
     * the current one. The project, context, locale, key, flavor, and type must
     * match. Other fields such as the pathName, state, and comment fields are
     * ignored as minor variations.
     *
     * @param {Resource} other another resource to test against the current one
     * @returns {boolean} true if these represent the same resource, false otherwise
     */
    same(other: Resource): boolean;
    /**
     * Escape text for writing to a database in a SQL command. This puts single
     * quotes around the string, and makes sure that all single quotes within
     * the string are escaped.
     *
     * @param {Object} str the item to escape
     * @returns {string} the escaped string
     */
    escapeText(str: any): string;
    /**
     * Add an instance of the same resource to the list of
     * instances. If the given resource matches the
     * current instance in all properties that affect the
     * possible translation, and differs from the current
     * instance by some property that does not affect
     * its translation, it will be added as an instance of
     * the same string. The following properties affect the
     * translation:
     *
     * <ul>
     * <li>context</li>
     * <li>datatype</li>
     * <li>dnt</li>
     * <li>flavor</li>
     * <li>project</li>
     * <li>reskey</li>
     * <li>resType</li>
     * <li>source</li>
     * <li>sourceHash</li>
     * <li>sourceArray</li>
     * <li>sourceLocale</li>
     * <li>targetLocale</li>
     * </ul>
     *
     * Differences in other properties, such as "comment" or
     * "origin" are considered instances of the same resource.
     *
     * If this method is given a resource that differs from
     * the current one by one of the above translation affecting
     * properties, it is not added to the list of instances. This
     * can be checked easily by calling the isInstance() method.
     *
     * @param {Resource} resource an instance of the current resource to
     * record
     * @returns {boolean} true if the instance was added, and
     * and false otherwise
     */
    addInstance(resource: Resource): boolean;
    /**
     * Check if the given resource is an instance of the current
     * resource. This method returns true if all properties which
     * affect the possible translation match between the given and
     * the current resource.
     *
     * @param {Resource} resource a resource to check
     * @returns {boolean} true if this is an instance of
     * the current resource, false otherwise.
     */
    isInstance(resource: Resource): boolean;
    /**
     * Return the list of instances of the current resource.
     *
     * @returns {Array.<Resource>} the list of instances of
     * the current resource
     */
    getInstances(): Array<Resource>;
    /**
     * Return true if this instance has been modified since its creation, and false otherwise.
     */
    isDirty(): boolean;
    /**
     * Clear the dirty flag. This is used for example when the Resource was
     * written to disk and the modifications are already recorded, allowing
     * new modifications later.
     */
    clearDirty(): void;
    /**
     * Return the location of the resource instance in the original file where it was read
     * from. This is usually an object containing a line and a char property which gives the
     * line number and character within that line where the representation of the resource
     * instance starts.
     *
     * @returns {import('./Location.js').LocationInfo|undefined} the location coordinates,
     * or undefined if no location information is available
     */
    getLocation(): import("./Location.js").LocationInfo | undefined;
    /**
     * Return the a hash key that uniquely identifies this resource.
     *
     * @abstract
     * @returns {string} a unique hash key for this resource
     */
    hashKey(): string;
    /**
     * Return the a hash key that uniquely identifies this resource, but uses the cleaned version of the string
     *
     * @abstract
     * @returns {string} a unique hash key for this resource with a cleaned string
     */
    cleanHashKey(): string;
}
