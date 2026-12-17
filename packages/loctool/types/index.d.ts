/**
 * TypeScript declarations for the loctool plugin API.
 *
 * These describe the plugin-facing surface documented in Plugins.md
 * (API, File, FileType, Project, Resource*, TranslationSet, Plugin).
 * They are intentional hand-written typings for the JavaScript loctool package.
 *
 * Copyright © 2024-2026, Box, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// --- from API.d.ts ---
/** the resource is a simple string */
type ResTypeString = "string";

/** the resource is an array of strings */
type ResTypeArray = "array";

/** the resource is a string with plural forms */
type ResTypePlural = "plural";

/**
 * the resource is a simple string with a context.
 * Strings in the different contexts may have the same content,
 * but are differentiated by their context.
 */
type ResTypeContextString = "contextString";

/**
 * the resource is a string from an iOS file.
 * These strings are handled slightly differently in that loctool
 * keeps track of the the source file where the string came from
 * originally so that it can write the translations to
 * appropriate .strings file.
 */
type ResTypeIosString = "iosString";

/**
 * Possible type identifiers for a resource.
 *
 * Possible values per
 * [`API.newResource` method documentation](https://github.com/iLib-js/loctool/blob/201b56fc5a524ae578b55f582ff9b309010b4c3c/docs/Plugins.md#api-class)
 *
 * Note that implementation of {@link API.newResource} seems to allow for the factory to be extended - so this type
 * should then be extended as well, see {@link ResourceFactoryMap} documentation.
 */
interface ResTypeMap {
    string: ResTypeString;
    array: ResTypeArray;
    plural: ResTypePlural;
    contextString: ResTypeContextString;
    iosString: ResTypeIosString;
}

type ResType = ResTypeMap[keyof ResTypeMap];

/**
 * Defines possible return types of the resource factory method {@link API.newResource}
 * per https://github.com/iLib-js/loctool/blob/201b56fc5a524ae578b55f582ff9b309010b4c3c/lib/ResourceFactory.js
 *
 * Note that the implementation linked above seems to allow for the factory to be extended - so this type should then be extended as well:
 * ```typescript
 * // define const identifier
 * type ResTypeCustom = "myCustomType";
 *
 * declare module "loctool" {
 *     // insert it into known resource type identifiers
 *     interface ResTypeMap {
 *         myCustomType: ResTypeCustom;
 *     }
 *     // and known return types of the resource factory method
 *     interface ResourceFactoryMap {
 *         myCustomType: ResTypeCustom;
 *     }
 * }
 * // implement the custom resource class
 * class ResourceCustom extends Resource {
 *     // use the defined type identifier
 *     getType(): ResTypeCustom {
 *         return "myCustomType";
 *     }
 * }
 * ```
 */
interface ResourceFactoryMap {
    string: ResourceString;
    array: ResourceArray;
    plural: ResourcePlural;
    iosString: ResourceString;
    contextString: ResourceString;
}

/**
 * Concrete return type of the {@link API.newResource} method
 * inferred based on the value provided to {@link NewResourceOptions.resType}.
 */
type InstantiatedResource<T extends ResType> = ResourceFactoryMap[T];

type BaseResourceOptions<T extends ResType> = {
    /** Type of resource to instantiate */
    resType: T;

    /** name of the project containing this resource */
    project?: string;

    /** the unique key of this resource */
    key?: string;

    /** the source locale of this resource */
    sourceLocale?: string;

    /**
     * boolean value which is true when the key is
     * generated automatically from the source rather
     * than given explicitly.
     */
    autoKey?: boolean;

    /** path to the file where this resource was extracted */
    pathName?: string;

    /**
     * state of the current resource.
     * Almost always, plugins should report that the state is "new".
     */
    state?: string;

    /** translator's comment */
    comment?: string;

    /**
     * data type used in xliff files to identify strings
     * as having been extracted from this type of file
     */
    datatype?: string;

    /** numerical index that gives the order of the strings in the source file. */
    index?: number;
};

type StringResourceOptions = {
    /**
     * the source string for the "string", "iosString"
     * and "contextString" resTypes
     */
    source?: string;
};

type ArrayResourceOptions = {
    /** the source array for the "array" resType */
    sourceArray?: string[];
};

type PluralResourceOptions = {
    /**
     * an object mapping CLDR plural categories to
     * source strings for the "plural" resType
     */
    sourcePlurals?: Record<string, string>;
};

interface ResourceOptionsMap {
    string: StringResourceOptions;
    iosString: StringResourceOptions;
    contextString: StringResourceOptions;
    array: ArrayResourceOptions;
    plural: PluralResourceOptions;
}

type NewResourceOptions<T extends ResType = ResType> = BaseResourceOptions<T> & ResourceOptionsMap[T];

type ResBundle = unknown;

/**
 * Utility helpers exposed to plugins via {@link API.utils}.
 * Only commonly used helpers are typed here; the runtime object has more.
 */
type APIUtils = {
    /**
     * Extract a locale from a pathname using a path template with locale tokens
     * (e.g. `[locale]`, `[localeDir]`).
     *
     * @param template path template containing locale placeholders
     * @param pathname path to parse
     * @returns the locale string found in the path, or `""` if none
     */
    getLocaleFromPath(template: string, pathname: string): string;
};

/**
 * Project configuration from `project.json` (and CLI overrides).
 * Known keys used by plugins are declared; plugin-specific sections are allowed.
 */
type ProjectSettings = {
    /** Target locales for this project */
    locales?: string[];
    /** Map from loctool locale to output locale (e.g. file-system or platform locale) */
    localeMap?: Record<string, string>;
    /** If true, skip pseudo-locale generation */
    nopseudo?: boolean;
    [key: string]: unknown;
};

export class API {
    /**
     * Return a new instance of a resource of the given type.
     * The options are passed to the resource subclass
     * constructor. The primary option is the "resType".
     *
     * @returns an instance of a resource subclass
     */
    newResource<T extends ResType>(options: NewResourceOptions<T>): InstantiatedResource<T>;

    /**
     * Create a new translation set. A translation set is
     * a set of resources which contain meta-data about their
     * strings and the source and translated strings themselves.
     * A translation set may contain the same source phrase
     * multiple times if the meta-data is different because the
     * same phrase may be used in different ways in different
     * contexts of the application and thus may need a different
     * translation.<p>
     *
     * This is differentiated from a translation memory where
     * there are translations of source strings or phrases
     * without meta-data and possibly broken into shorter units.
     * A translation memory may also have multiple translations
     * for a particular source phrase, but which one should be
     * used for a particular source string in the application
     * is unclear because there is no meta-data associating
     * each translation with the source string.<p>
     *
     * The purpose of a translation memory is to aid a translator
     * in reusing translations that they have previous done
     * for consistency and speed of translation. The purpose
     * of a translation set is to denote which translations
     * are used for each source string in the application in
     * its idiosyncratic context.<p>
     *
     * The loctool uses translation sets to collect source strings
     * in the application and to represent translations of them.
     *
     * @param sourceLocale the locale spec of the
     * source locale. If not specified, the project's source
     * locale is used.
     * @returns a new translation set instance
     */
    newTranslationSet<R extends Resource = Resource>(sourceLocale?: string): TranslationSet<R>;

    /**
     * Object containing some utility functions and data that the
     * plugin may need.
     */
    get utils(): APIUtils;

    /**
     * Return true if the given locale spec is for a pseudo-locale.
     * A pseudo-locale is one where an algorithm is applied
     * to the source text to create a pseudo-localization. This is
     * useful for localization enablement testing or font testing.
     *
     * @param locale the locale spec for the locale to test
     * @returns true if the given locale is a pseudo-locale
     * and false otherwise.
     */
    isPseudoLocale(locale: string): boolean;

    /**
     * Return a pseudo-translation resource bundle. This kind of
     * resource bundle applies a function over a source string to
     * produce a translated string. The resulting translated string
     * may be used for i18n testing or as an actual translation.
     *
     * @param locale the target locale of the pseudo bundle
     * @param filetype the file type of the file where
     *   the source strings are extracted from
     * @param project the project where the source
     *   strings are extracted from
     * @returns a resource bundle that automatically
     *   translates source strings
     */
    getPseudoBundle(locale: string, filetype: FileType, project: Project): ResBundle;

    /**
     * Return a FileType instance that represents the type of file
     * that is used as a resource file for the given source file
     * type. For example, Java source files use the properties files
     * as resource file types.
     * @param type the type of source file
     * @returns a file type instance that represents the
     *   resource file type for the given source file type
     */
    getResourceFileType(type: string): FileType;
}

// --- from File.d.ts ---
export interface File {
    // note: the following constructor signature is commented out
    // because as per the documentation, File class should be instantiated
    // by FileType class
    // /**
    //  * Construct a new instance of this file class for the file
    //  * at the given pathName.
    //  *
    //  * @param pathName path to the file to respresent
    //  * @param API a set of calls that that the plugin can use
    //  * to get things done.
    //  */
    // /* eslint-disable-next-line @typescript-eslint/no-misused-new --
    //  * even though it currently seems that loctool does NOT instantiate
    //  * this class on its own anywhere, constructor signature is nonetheless
    //  * defined as part of the File interface in the documentation
    //  */
    // constructor(pathName: string, API: API): File;

    /**
     * Extract all the localizable strings from the file and add
     * them to the project's translation set. This method should
     * open the file, read its contents, parse it, and add each
     * string it finds to the project's traslation set, which can
     * be retrieved from the API passed to the constructor.
     */
    extract(): void;

    /**
     * Return the set of string resources found in the current file.
     *
     * @returns The set of resources found in the
     * current file.
     */
    getTranslationSet(): TranslationSet;

    /**
     * If the source file was modified in any way during the
     * extraction, this method allows the plugin to write out the
     * source file back to disk to the appropriate file.
     */
    write(): void;

    /**
     * Return the location on disk where the version of this file,
     * localized for the given locale, should be written.
     *
     * @param locale the locale spec for the target locale
     * @returns the localized path name
     */
    getLocalizedPath(locale: string): string;

    /**
     * Localize the contents of this file and write out the
     * localized file to a different file path.
     *
     * @param translations the current set of
     * translations
     * @param locales array of locales to translate to
     */
    localize(translations: TranslationSet, locales: string[]): void;
}

// --- from FileType.d.ts ---
export interface FileType {
    // note: the following commented-out constructor signature is instead defined in the Plugin interface
    // /**
    //  * Construct a new instance of this filetype subclass to represent
    //  * a collection of files of this type. Instances of this class
    //  * should store the API for use later to access things inside of
    //  * the loctool.
    //  *
    //  * @param project an instance of a project in which this
    //  * filetype exists
    //  * @param API a set of calls that that the plugin can use
    //  * to get things done
    //  */
    // /* eslint-disable-next-line @typescript-eslint/no-misused-new --
    //  * loctool expects that plugin returns a class which it then instantiates
    //  * using specifically this signature;
    //  * see https://github.com/iLib-js/loctool/blob/285401359f923c1be11e7329b549ed11b4099637/lib/CustomProject.js#L108
    //  */
    // constructor(project: Project, API: API): FileType;

    /**
     * Return true if the given path is handled by the current file type.
     *
     * @param pathName path to the file being queried
     * @returns true if the path is handled by this type,
     * or false otherwise
     */
    handles(pathName: string): boolean;

    /**
     * Return the file name extensions that correspond to this file
     * type. The extensions should be returned as an array of strings
     * that include the dot or other separator. The extensions array
     * is used to do a rough filter of all the files, and the
     * handles() method is called for each file to verify whether
     * or not that particular file is handled.
     *
     * @example
     * // Extensions for Java files:
     * getExtensions() {
     *     return [".java", ".jav"];
     * }
     *
     * @returns an array of strings that give the
     * file name extensions of the files that this file type handles
     */
    getExtensions(): string[];

    /**
     * Return a unique name for this type of plugin that can be
     * displayed to a user.
     *
     * @returns a unique name for this type of plugin
     */
    name(): string;

    /**
     * Write out the aggregated resources for this file type. In
     * some cases, the string are written out to a common resource
     * file, and in other cases, to a type-specific resource file.
     * In yet other cases, nothing is written out, as the each of
     * the files themselves are localized individually, so there
     * are no aggregated strings.
     */
    write(): void;

    /**
     * Return a new instance of a file class for the given path.
     * This method acts as a factory for the file class that
     * goes along with this filetype class.
     * @param pathInProject path to the file to represent \
     * NOTE: per https://github.com/iLib-js/loctool/blob/285401359f923c1be11e7329b549ed11b4099637/loctool.js#L650
     * it seems that loctool supplies a path relative to the project root
     * @returns a File class instance for the given path
     */
    newFile(pathInProject: string): File;

    /**
     * Return a unique string that can be used to identify strings
     * that come from this type of file. This is used in XLIFF files
     * and a few other places to identify the file type. The value
     * must be one of the strings from the XLIFF specification
     * at [http://docs.oasis-open.org/xliff/v1.2/os/xliff-core.html#datatype]
     * or a custom string that starts with "x-".
     *
     * @returns a unique string to identify strings from
     * this type of file
     */
    getDataType(): string;

    /**
     * Return a hash that maps the class of a resource to a specific
     * resource type. The properties of the hash are the classes "string",
     * "array", and "plural". The values are one of the resource types
     * given below in the discussion about resources. If any of the
     * properties are left out, the default is assumed. The default for
     * "string" is "string", for "array" is "array", and for "plural" it
     * is "plural". If the return value is undefined, all of the classes
     * will use the default types.
     *
     * @example
     * // Return value for an Android string which defines strings as
     * // being of the context string type, and arrays and plurals are
     * // of the default type:
     * {
     *     "string": "contextString"
     * }
     *
     * @returns a object which maps the resource class
     * name to the resource type
     */
    getDataTypes(): Record<string, string> | undefined;

    /**
     * Return the translation set containing all of the extracted
     * resources for all instances of this type of file. This includes
     * all new strings and all existing strings. If it was extracted
     * from a source file, it should be returned here.
     *
     * @returns the set containing all of the
     * extracted resources
     */
    getExtracted(): TranslationSet;

    /**
     * Add the contents of the given translation set to the extracted resources
     * for this file type.
     *
     * @param set set of resources to add to the current set
     */
    addSet(set: TranslationSet): void;

    /**
     * Return the translation set containing all of the new
     * resources for all instances of this type of file.
     *
     * @returns the set containing all of the
     * new resources
     */
    getNew(): TranslationSet;

    /**
     * Return the translation set containing all of the pseudo
     * localized resources for all instances of this type of file.
     *
     * @returns the set containing all of the
     * pseudo localized resources
     */
    getPseudo(): TranslationSet;
}

// --- from Plugin.d.ts ---
export type Plugin = {
    /**
     * Construct a new instance of this filetype subclass to represent
     * a collection of files of this type. Instances of this class
     * should store the API for use later to access things inside of
     * the loctool.
     *
     * @param project an instance of a project in which this
     * filetype exists
     * @param API a set of calls that that the plugin can use
     * to get things done
     */
    new (project: Project, API: API): FileType;
};

// --- from Project.d.ts ---
export class Project {
    /**
     * Project settings from `project.json` (merged with CLI overrides).
     * Plugin-specific config typically lives under a named section
     * (e.g. `settings.sectionedText`).
     */
    settings: ProjectSettings;

    /**
     * Return the translation set for this project.
     *
     * @returns the translation set
     */
    getTranslationSet(): TranslationSet;

    /**
     * Return the unique id of this project. Often this is the
     * name of the repository in source control.
     *
     * @returns the unique id of this project
     */
    getProjectId(): string;

    /**
     * Return the root directory of this project.
     *
     * @returns the path to the root dir of this project
     */
    getRoot(): string;

    /**
     * Add the given path name the list of files in this project.
     *
     * @param pathName the path to add to the project
     */
    addPath(pathName: string): void;

    /**
     * Return an array of resource directories for the file type.
     * If there are no resource directories for the file type,
     * then this returns an empty array.
     *
     * @param type ?
     * @returns an array of resource directories
     * for the file type.
     */
    getResourceDirs(type: string): string[];

    /**
     * Return true if the given path is included in the list of
     * resource directories for the given type. This method returns
     * true for any path to a directory or file within any resource
     * directory or any of its subdirectories.
     *
     * @param type the type of resources being tested
     * @param pathName the directory name to test
     * @returns true if the path is within one of
     * the resource directories, and false otherwise
     */
    isResourcePath(type: string, pathName: string): boolean;

    /**
     * Return true if the given locale is the source locale of this
     * project, or any of the flavors thereof.
     * @param locale the locale spec to test
     * @returns true if the given locale is the source
     * locale of this project or any of its flavors, and false
     * otherwise.
     */
    isSourceLocale(locale: string): boolean;

    /**
     * Get the source locale for this project.
     *
     * @returns the locale spec for the source locale of
     * this project
     */
    getSourceLocale(): string;

    /**
     * Get the pseudo-localization locale for this project.
     *
     * @returns the locale spec for the pseudo locale of
     * this project
     */
    getPseudoLocale(): string;

    /**
     * Return the resource file type for this project.
     * The resource file type will be able to read in and
     * write out resource files and other file types put
     * their resources here. The type parameter tells
     * which type of resources are being sought. A project
     * for example may contain separate resource files for
     * javascript and ruby.
     *
     * @param type the type of resource being sought
     * @returns the resource file type for this
     * project, which may be an instance of another file
     * type plugin
     */
    getResourceFileType(type: string): FileType;
}

// --- from Resource.d.ts ---
type ResourceProps = {
    /** the project that this resource is in */
    project: string;
    /**
     * The context for this resource, such as "landscape mode", or "7200dp",
     * which differentiates it from the base resource that has no special context.
     * The default if this property is not specified is undefined, meaning no context.
     */
    context?: string;
    /** the locale of the source resource. */
    sourceLocale: string;
    /** the locale of the target resource. */
    targetLocale: string;
    /** the unique key of this string, which should include the context of the string */
    key: string;
    /** pathName to the file where the string was extracted from */
    pathName: string;
    /** true if the key was generated based on the source text */
    autoKey: boolean;
    /** current state of the resource (ie. "new", "translated", or "accepted") */
    state: ResourceState;
};

type ResourceState = "new" | "translated" | "accepted";

type ResourceTypeString = "string";
type ResourceTypeArray = "array";
type ResourceTypePlural = "plural";
/**
 * Possible type identifiers for a resource as defined in Resource.getType() in
 * https://github.com/iLib-js/loctool/blob/201b56fc5a524ae578b55f582ff9b309010b4c3c/docs/Plugins.md#resource
 */
type ResourceType = ResourceTypeString | ResourceTypeArray | ResourceTypePlural;

export class Resource {
    /**
     * @class Represents a resource from a resource file or
     * extracted from the code.
     * @param props properties of the string
     */
    constructor(props: ResourceProps);

    /**
     * Return the project that this resource was found in.
     *
     * @returns the project of this resource
     */
    getProject(): string;

    /**
     * Return the unique key of this resource.
     *
     * @returns the unique key of this resource
     */
    getKey(): string;

    /**
     * Return the resource type of this resource.
     *
     * @returns the resource type of this resource
     */
    getType(): ResourceType;

    /**
     * Return the data type of this resource.
     *
     * @returns the data type of this resource
     */
    getDataType(): string;

    /**
     * Return true if the key of this resource was automatically generated,
     * and false if it was an explicit key.
     *
     * @returns true if the key of this string was auto generated,
     * false otherwise
     */
    getAutoKey(): boolean;

    /**
     * Return the context of this resource, or undefined if there
     * is no context.
     * @returns the context of this resource, or undefined if there
     * is no context.
     */
    getContext(): string | undefined;

    /**
     * Return the source locale of this resource, or undefined if there
     * is no context or the locale is the same as the project's source locale.
     * @returns the locale of this resource, or undefined if there
     * is no locale.
     */
    getSourceLocale(): string | undefined;

    /**
     * Set the source locale of this resource.
     * @param locale the source locale of this resource
     */
    setSourceLocale(locale: string): void;

    /**
     * Return the target locale of this resource, or undefined if the resource
     * is a source-only resource.
     * @returns the locale of this resource, or undefined if there
     * is no locale.
     */
    getTargetLocale(): string | undefined;

    /**
     * Set the target locale of this resource.
     * @param locale the target locale of this resource
     */
    setTargetLocale(locale: string): void;

    /**
     * Return the state of this resource. This is a string that gives the
     * stage of life of this resource. Currently, it can be one of "new",
     * "translated", or "accepted".
     *
     * @returns the state of this resource
     */
    getState(): ResourceState;

    /**
     * Set the state of this resource. This is a string that gives the
     * stage of life of this resource. Currently, it can be one of "new",
     * "translated", or "accepted".
     *
     * @param state the state of this resource
     */
    setState(state: ResourceState): void;

    /**
     * Return the original path to the file from which this resource was
     * originally extracted.
     *
     * @returns the path to the file containing this resource
     */
    getPath(): string;

    /**
     * Return the translator's comment for this resource if there is
     * one, or undefined if not.
     *
     * @returns the translator's comment for this resource
     * if the engineer put one in the code
     */
    getComment(): string | undefined;

    /**
     * Set the translator's comment for this resource.
     *
     * @param comment the translator's comment to set. Use
     * undefined to clear the comment
     */
    setComment(comment: string | undefined): void;

    /**
     * Return the localize flag of this resource.
     * This flag indicates whether we should look up a translation for this resource.
     * When false, we should simply substitute the source back
     *
     * @returns the localize flag of this resource
     */
    getLocalize(): boolean;

    /**
     * Return the name of the flavor for this resource, or undefined
     * for the "main" or default flavor.
     *
     *  @returns the name of the flavor for this
     *  resource or undefined for the main or default flavor
     */
    getFlavor(): string | undefined;

    /**
     * Return true if the other resource represents the same resource as
     * the current one. The project, context, locale, key, flavor, and type must
     * match. Other fields such as the pathName, state, and comment fields are
     * ignored as minor variations.
     *
     * @param other another resource to test against the current one
     * @returns true if these represent the same resource, false otherwise
     */
    same(other: Resource): boolean;

    /**
     * Return the number of strings in this resource.
     *
     * @returns the number of strings in this resource
     */
    size(): number;

    /**
     * Clone this resource and override the properties with the given ones.
     *
     * @param overrides optional properties to override in
     * the cloned object
     * @returns a clone of this resource
     */
    clone(overrides?: Partial<ResourceProps>): Resource;

    /**
     * Return true if the other resource contains the exact same resource as
     * the current one. All fields must match.
     *
     * @param other another resource to test against the current one
     * @returns true if these represent the same resource, false otherwise
     */
    equals(other: Resource): boolean;

    /**
     * Return the a hash key that uniquely identifies this resource. The hash
     * key is used to look up a resource in a translation set.
     *
     *  @returns a unique hash key for this resource
     */
    hashKey(): string;

    /**
     * Return the a hash key that uniquely identifies the translation of
     * this resource to the given locale.
     *
     * @param locale a locale spec of the desired translation
     * @returns a unique hash key for this resource
     */
    hashKeyForTranslation(locale: string): string;

    /**
     * Return the cleaned hash key that uniquely identifies this resource.
     * A cleaned hash key is meant to increase matches between source
     * strings that only differ in ways that do not affect the translation.
     * For example, if string #1 has 4 spaces at the beginning, and string
     * #2 has 12 spaces at the beginning, but they both have the exact
     * same text after that, there is no good reason that they should not
     * share the same translation. The spaces do not really affect the
     * traslation of that text. A cleaned hash key can be cleaned in
     * a variety of ways, and the exact methods used are unique to the
     * type of resource.
     *
     *  @returns a unique hash key for this resource, but cleaned
     */
    cleanHashKey(): string;

    /**
     * Return a cleaned hash key that uniquely identifies the translation of
     * this resource to the given locale. See above for a definition of a
     * cleaned hash key.
     *
     * @param locale a locale spec of the desired translation
     * @returns a unique hash key for this resource's string
     */
    cleanHashKeyForTranslation(locale: string): string;

    isInstance(resource);

    addInstance(resource);

    getInstances();
}

// --- from ResourceArray.d.ts ---
export class ResourceArray extends Resource {
    getType(): ResourceTypeArray;

    /**
     * Return the array of source strings for this resource.
     *
     * @returns the array of strings that are
     * the source of this resource
     */
    getSourceArray(): string[];

    /**
     * Set the array of source strings for this resource.
     *
     * @param arr the array of strings to set
     * as the source array
     */
    setSourceArray(arr: string[]): void;

    /**
     * Return the array of target strings for this resource. The
     * target string at array position N corresponds to the source
     * string at position N.
     *
     * @returns the array of strings that are
     * the target value of this resource
     */
    getTargetArray(): string[];

    /**
     * Set the array of target strings for this resource.
     *
     * @param arr the array of strings to set
     * as the target array
     */
    setTargetArray(arr: string[]): void;

    /**
     * Return the source string with the given index into the array.
     *
     * @param i The index of the string being sought
     * @returns the value of the string at index i or
     * undefined if i is outside the bounds of the array
     */
    getSource(i: number): string | undefined;

    /**
     * Return the target string with the given index into the array.
     *
     * @param i The index of the string being sought
     * @returns the value of the string at index i or
     * undefined if i is outside the bounds of the array
     */
    getTarget(i: number): string | undefined;

    /**
     * Add a string to the source array at index i.
     *
     * @param i the index at which to add the string
     * @param str the string to add
     */
    addSource(i: number, str: string): void;

    /**
     * Add a string to the target array at index i.
     *
     * @param i the index at which to add the string
     * @param str the string to add
     */
    addTarget(i: number, str: string): void;

    /**
     * Return the length of the array of strings in this resource.
     *
     * @returns the length of the array of strings in this
     * resource
     */
    size(): number;
}

// --- from ResourcePlural.d.ts ---
type PluralCategoryZero = "zero";
type PluralCategoryOne = "one";
type PluralCategoryTwo = "two";
type PluralCategoryFew = "few";
type PluralCategoryMany = "many";
type PluralCategoryOther = "other";

/**
 * Plural categories defined per the Unicode CLDR specification: http://cldr.unicode.org/index/cldr-spec/plural-rules
 */
export type PluralCategory =
    | PluralCategoryZero
    | PluralCategoryOne
    | PluralCategoryTwo
    | PluralCategoryFew
    | PluralCategoryMany
    | PluralCategoryOther;

export class ResourcePlural extends Resource {
    /**
     * Return the source plurals hash of this plurals resource.
     * The hash maps the plural category to the source string
     * for that category.
     */
    getSourcePlurals(): Record<PluralCategory, string>;

    /**
     * Return the target plurals hash of this plurals resource.
     * The hash maps the plural category to the translation of
     * the source string for that category. Note that the source
     * and target hashes may contain different categories due
     * to the differences in plural rules between the source and
     * target languages.
     */
    getTargetPlurals(): Record<PluralCategory, string>;

    /**
     * Set the source plurals hash of this plurals resource.
     */
    setSourcePlurals(plurals: Record<PluralCategory, string>): void;

    /**
     * Set the target plurals hash of this plurals resource.
     */
    setTargetPlurals(plurals: Record<PluralCategory, string>): void;

    /**
     * Return the source string of the given plural category.
     *
     * @param pluralCategory the category of the
     * source string being sought
     * @returns the source string for the given
     * plural category
     */
    getSource(pluralCategory: PluralCategory): string | undefined;

    /**
     * Return the target string of the given plural category.
     *
     * @param pluralCategory the category of the
     * target string being sought
     * @returns the target string for the given
     * plural class
     */
    getTarget(pluralCategory: PluralCategory): string | undefined;

    /**
     * Return the number of plural categories in
     * the source of this resource.
     *
     * @returns the number of source categories
     */
    getClasses(): number;

    /**
     * Add a string with the given plural category to the source of
     * this plural resource.
     *
     * @param pluralCategory the CLDR category of this string
     * @param str the source string to add for the category
     */
    addSource(pluralCategory: PluralCategory, str: string): void;

    /**
     * Add a string with the given plural category to the target of
     * this plural resource.
     *
     * @param pluralCategory the CLDR category of this string
     * @param str the target string to add for the category
     */
    addTarget(pluralCategory: PluralCategory, str: string): void;

    /**
     * Return the number of categories in this resource. If
     * there are translations in this resource, the number of target categories
     * is returned. If there are only source strings in this resource,
     * the number of source categories is returned.
     *
     * @returns the number of categories in this
     * resource
     */
    size(): number;
}

// --- from ResourceString.d.ts ---
export class ResourceString extends Resource {
    getType(): ResourceTypeString;

    /**
     * Return the source string written in the source
     * locale of this resource string.
     *
     * @returns the source string
     */
    getSource(): string;

    /**
     * Set the source string written in the source
     * locale of this resource string.
     *
     * @param str the source string
     */
    setSource(str: string): string;

    /**
     * Return the string written in the target locale.
     *
     * @returns the source string
     */
    getTarget(): string;

    /**
     * Set the target string of this resource.
     *
     * @param str the target string
     */
    setTarget(str: string): string;
}

// --- from TranslationSet.d.ts ---
type Criteria = unknown;

export class TranslationSet<R extends Resource = Resource> {
    /**
     * Get a resource by its hashkey.
     *
     * @param hashkey The unique hashkey of the resource being sought.
     * @returns a resource corresponding to the hashkey, or
     * undefined if there is no resource with that key
     */
    get(hashkey: string): R | undefined;

    /**
     * Get a resource by its clean string hashkey.
     *
     * @param hashkey The unique hashkey of the resource being sought.
     * @returns a resource corresponding to the hashkey, or undefined if there is no
     * resource with that key
     */
    getClean(hashkey: string): R | undefined;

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
     * @param source The source string to look up
     * @param context The optional context of the resource being sought.
     * @returns a resource corresponding to the source string, or
     * undefined if there is no resource with that source
     */
    getBySource(source: string, context?: string): R | undefined;

    /**
     * Return all resources in this set.
     *
     * @returns an array of resources in this set,
     * possibly empty
     */
    getAll(): R[];

    /**
     * Add a resource to this set. If this resource has the same key
     * as an existing resource, but a different locale, then this
     * resource is added a translation instead.
     *
     * @param resource a resource to add to this set
     */
    add(resource: R): void;

    /**
     * Add every resource in the given array to this set.
     * @param resources an array of resources to add
     * to this set
     */
    addAll(resources: R[]): void;

    /**
     * Add every resource in the given translation set to this set,
     * merging the results together.
     *
     * @param set an set of resources to add
     * to this set
     */
    addSet(set: TranslationSet<R>): void;

    /**
     * Return the number of unique resources in this set.
     * @param context The optional context of the resource being counted.
     * @param locale the locale of the resources being counted
     * @returns the number of unique resources in this set
     */
    size(context?: string, locale?: string): number;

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
     * @returns true if the set is dirty, false otherwise
     */
    isDirty(): boolean;

    /**
     * Remove a resource from the set. The resource must have at
     * least enough fields specified to uniquely identify the
     * resource to remove. These are: project, context, locale,
     * resType, and reskey.
     *
     * @param resource The resource to remove
     * @returns true if the resource was removed successfully
     * and false otherwise
     */
    remove(resource: R): boolean;

    /**
     * Get a resource by the given criteria.
     * @param criteria the filter criteria to select the resources to return
     * @returns the array of Resources, or undefined if the
     * retrieval did not find any resources that match or there was some error
     */
    getBy(options: Criteria): R[] | undefined;

    /**
     * Return an array of all the project names in the database.
     *
     * @returns the array of project names
     * or undefined if there are no projects in the set
     */
    getProjects(): string[] | undefined;

    /**
     * Return an array of all the contexts within the given project
     * in the set. The root context is just the empty string.
     * The root context is where all strings will go if they are
     * not given an explicit context in the resource file or code.
     *
     * @param project the project that contains
     * the contexts or undefined to mean all projects
     * @returns the array of context names
     * or undefined if there are no contexts in the set
     */
    getContexts(project?: string): string[] | undefined;

    /**
     * Return an array of all the locales available within the given
     * project and context in the set. The root context is just
     * the empty string. The locales are returned as BCP-47 locale
     * specs.
     *
     * @param project the project that contains
     * the contexts or undefined to mean all projects
     * @param context the context that contains
     * the locales or undefined to mean all locales.
     * Use the empty string "" for the default/root context.
     * @returns the array of context names
     * or undefined if there are no contexts in the set
     */
    getLocales(project?: string, context?: string): string[] | undefined;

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
     * @param other the other set to diff against
     * @returns the differences between the other
     * set and this one
     */
    diff<OtherR extends Resource = Resource>(other: TranslationSet<OtherR>): TranslationSet<R & OtherR>;
}
