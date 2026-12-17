export default TranslationSet;
/**
 * @class A class that represents a set of translations used in
 * a project.
 *
 * @constructor
 * @param {String=} sourceLocale the source locale for this set; defaults to `"zxx-XX"`
 * @param {Object=} options options controlling this set
 */
declare class TranslationSet {
    constructor(sourceLocale?: string);
    sourceLocale: string;
    resources: any[];
    byHashKey: {};
    byCleanHashKey: {};
    dirty: boolean;
    stringsBySource: {};
    byResKey: {};
    resourceIndex: number;
    /**
     * Get a resource by its hashkey.
     *
     * @param {String} hashkey The unique hashkey of the resource being sought.
     * @returns {Resource|undefined} a resource corresponding to the hashkey, or undefined if there is no
     * resource with that key
     */
    get(hashkey: string): Resource | undefined;
    /**
     * Get a resource by its clean string hashkey.
     *
     * @param {String} hashkey The unique hashkey of the resource being sought.
     * @returns {Resource|undefined} a resource corresponding to the hashkey, or undefined if there is no
     * resource with that key
     */
    getClean(hashkey: string): Resource | undefined;
    /**
     * Get a resource by its source string and context. The source string must be written
     * in the language and script of the source locale. For array types, the
     * source string
     * must be one of the values in the string array. For plural types, it
     * must be one of the values of the quantities.<p>
     *
     * If the context is undefined,
     * this method will find the base generic resource with no context.
     *
     * @param {String} source The source string to look up
     * @param {String|undefined} context The optional context of the resource being sought.
     * @returns {Resource|undefined} a resource corresponding to the source string, or
     * undefined if there is no resource with that source
     */
    getBySource(source: string, context: string | undefined): Resource | undefined;
    /**
     * Return all resources in this set.
     *
     * @returns {Array.<Resource>} an array of resources in this set,
     * possibly empty
     */
    getAll(): Array<Resource>;
    /**
     * @private
     */
    private addRes;
    /**
     * Add a resource to this set. If this resource has the same key
     * as an existing resource, but a different locale, then this
     * resource is added a translation instead.
     *
     * @param {Resource} resource a resource to add to this set
     */
    add(resource: Resource): void;
    /**
     * Add every resource in the given array to this set.
     * @param {Array.<Resource>} resources an array of resources to add
     * to this set
     */
    addAll(resources: Array<Resource>): void;
    /**
     * Add every resource in the given translation set to this set,
     * merging the results together.
     *
     * @param {TranslationSet} set an set of resources to add
     * to this set
     */
    addSet(set: TranslationSet): void;
    /**
     * Return the number of unique resources in this set.
     * @returns {number} the number of unique resources in this set
     */
    size(): number;
    /**
     * Reset the dirty flag to false, meaning the set is clean. This will
     * allow callers to tell if any more resources were added after
     * this call was made because adding those resources will set
     * the dirty flag to true again.
     */
    setClean(): void;
    /**
     * Return whether or not this set is dirty. The dirty flag is set
     * whenever a new resource was added to or removed from the set
     * after it was created or since the last time the setClean method
     * was called.
     * @return {boolean} true if the set is dirty, false otherwise
     */
    isDirty(): boolean;
    /**
     * Remove a resource from the set. The resource must have at
     * least enough fields specified to uniquely identify the
     * resource to remove. These are: project, context, locale,
     * resType, and reskey.
     *
     * @param {Resource} resource The resource to remove
     * @returns {boolean} true if the resource was removed successfully
     * and false otherwise
     */
    remove(resource: Resource): boolean;
    /**
     * @private
     */
    private _select;
    /**
     * Get a resource by the given criteria.
     * @param {Object} criteria the filter criteria to select the resources to return
     * @returns {Array.<Resource>|undefined} the array of Resources, or undefined if the
     * retrieval did not find any resources that match or there was some error
     */
    getBy(options: any): Array<Resource> | undefined;
    /**
     * Return an array of all the project names in the database.
     *
     * @returns {Array.<String>|undefined} the array of project names
     * or undefined if there are no projects in the set
     */
    getProjects(): Array<string> | undefined;
    /**
     * Return an array of all the contexts within the given project
     * in the set. The root context is just the empty string.
     * The root context is where all strings will go if they are
     * not given an explicit context in the resource file or code.
     *
     * @param {String|undefined} project the project that contains
     * the contexts or undefined to mean all projects
     * @returns {Array.<String>|undefined} the array of context names
     * or undefined if there are no contexts in the set
     */
    getContexts(project: string | undefined): Array<string> | undefined;
    /**
     * Return an array of all the locales available within the given
     * project and context in the set. The root context is just
     * the empty string. The locales are returned as BCP-47 locale
     * specs.
     *
     * @param {String|undefined} project the project that contains
     * the contexts or undefined to mean all projects
     * @param {String|undefined} context the context that contains
     * the locales or undefined to mean all locales.
     * Use the empty string "" for the default/root context.
     * @returns {Array.<String>|undefined} the array of context names
     * or undefined if there are no contexts in the set
     */
    getLocales(project: string | undefined, context: string | undefined): Array<string> | undefined;
    /**
     * Clear all resources from this set.
     */
    clear(): void;
    /**
     * Return a new translation set that contains the differences
     * between the current set and the other set. Resources are
     * added to the difference set if they exist in the other
     * set but not the current one, or if they exist in both
     * sets, but contain different fields.
     *
     * @param {TranslationSet} other the other set to diff against
     * @returns {TranslationSet} the differences between the other
     * set and this one
     */
    diff(other: TranslationSet): TranslationSet;
}
