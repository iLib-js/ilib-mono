/**
 * TypeScript declarations for ilib-tools-common.
 *
 * Hand-written typings for the JavaScript package. Cover the public surface
 * exported from `src/index.js`, with enough detail for current TypeScript
 * consumers (ilib-po, loctool plugins, etc.).
 *
 * Copyright © 2024-2026 Box, Inc. / JEDLSoft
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

export type ResourceType = "string" | "array" | "plural";

export interface ResourceProps {
    project?: string;
    context?: string;
    sourceLocale?: string;
    locale?: string;
    targetLocale?: string;
    key?: string;
    reskey?: string;
    pathName?: string;
    autoKey?: boolean;
    state?: string;
    id?: string | number;
    formatted?: boolean;
    comment?: string;
    origin?: string;
    dnt?: boolean;
    datatype?: string;
    sourceHash?: string;
    localize?: boolean;
    flavor?: string;
    index?: number;
    location?: unknown;
    resfile?: string;
    metadata?: Record<string, unknown>;
    source?: unknown;
    target?: unknown;
    [key: string]: unknown;
}

export declare const VALID_STATES: string[];
export declare function isValidState(state: string): boolean;

export declare class Resource {
    source: any;
    target: any;

    constructor(props?: ResourceProps);

    getProject(): any;
    getKey(): any;
    getSource(): any;
    getTarget(): any;
    getType(): any;
    getDataType(): any;
    getAutoKey(): boolean;
    getContext(): any;
    getMetadata(): Record<string, unknown> | undefined;
    setMetadata(data: Record<string, unknown> | undefined): void;
    getSourceLocale(): string;
    setSourceLocale(locale: string): void;
    getTargetLocale(): string | undefined;
    setTargetLocale(locale: string): void;
    getState(): string | undefined;
    setSourceHash(hashValue: string): void;
    getSourceHash(): string | undefined;
    setProject(project: string): void;
    setState(state: string): void;
    getPath(): string;
    getComment(): any;
    setComment(comment: string | undefined): void;
    getDNT(): boolean | undefined;
    setDNT(flag: boolean): void;
    getId(): string | number | undefined;
    getOrigin(): string | undefined;
    getLocalize(): boolean;
    getFlavor(): string | undefined;
    getResFile(): string | undefined;
    addInstance(resource: Resource): void;
    isInstance(resource: Resource): boolean;
    getInstances(): Resource[];
    isDirty(): boolean;
    getLocation(): unknown;
    hashKey(): string;
}

export declare class ResourceString extends Resource {
    constructor(props?: ResourceProps);
    setSource(str: string): void;
    setTarget(str: string): void;
    size(): number;
    hashKey(): string;
    hashKeyForTranslation(locale: string): string;
    isInstance(resource: Resource): boolean;
    static hashKey(
        project?: string,
        locale?: string,
        reskey?: string,
        datatype?: string,
        flavor?: string,
        context?: string,
        sourceHash?: string
    ): string;
}

export declare class ResourceArray extends Resource {
    constructor(props?: ResourceProps);
    setSource(arr: string[]): void;
    setTarget(arr: string[]): void;
    /** @deprecated Use getSource() instead */
    getSourceArray(): string[] | undefined;
    /** @deprecated Use getTarget() instead */
    getTargetArray(): string[] | undefined;
    getSourceItem(i: number): string | undefined;
    getTargetItem(i: number): string | undefined;
    addSourceItem(i: number, str: string): void;
    addTargetItem(i: number, str: string): void;
    static hashKey(
        project?: string,
        context?: string,
        locale?: string,
        reskey?: string
    ): string;
    hashKey(): string;
    hashKeyForTranslation(locale: string): string;
}

export type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";
export type PluralMap = Partial<Record<PluralCategory, string>>;

export declare class ResourcePlural extends Resource {
    constructor(props?: ResourceProps);
    setSource(plurals: PluralMap): void;
    setTarget(plurals: PluralMap): void;
    /** @deprecated Use getSource() instead */
    getSourcePlurals(): PluralMap | undefined;
    /** @deprecated Use getTarget() instead */
    getTargetPlurals(): PluralMap | undefined;
    /** @deprecated Use getSource() instead */
    getSourceStrings(): PluralMap | undefined;
    /** @deprecated Use getTarget() instead */
    getTargetStrings(): PluralMap | undefined;
    getSourcePlural(pluralClass: PluralCategory | string): string | undefined;
    getTargetPlural(pluralClass: PluralCategory | string): string | undefined;
    addSourcePlural(pluralClass: PluralCategory | string, str: string): void;
    addTargetPlural(pluralClass: PluralCategory | string, str: string): void;
    static hashKey(
        project?: string,
        context?: string,
        locale?: string,
        reskey?: string
    ): string;
    hashKey(): string;
    hashKeyForTranslation(locale: string): string;
}

export declare class TranslationSet {
    constructor(sourceLocale?: string);
    get(hashkey: string): any;
    getClean(hashkey: string): any;
    getBySource(source: string, context?: string): any;
    getAll(): any[];
    add(resource: Resource): void;
    addAll(resources: Resource[]): void;
    addSet(set: TranslationSet): void;
    size(): number;
    setClean(): void;
    isDirty(): boolean;
    getBy(options?: Record<string, unknown>): any[];
    getProjects(): string[] | undefined;
    getContexts(project?: string): string[] | undefined;
    getLocales(project?: string, context?: string): string[] | undefined;
    clear(): void;
}

export interface ResourceXliffOptions {
    path?: string;
    sourceLocale?: string;
    project?: string;
    version?: string | number;
    style?: string;
    allowDups?: boolean;
    xliff?: unknown;
    "tool-id"?: string;
    "tool-name"?: string;
    "tool-version"?: string;
    "tool-company"?: string;
    copyright?: string;
}

export declare class ResourceXliff {
    constructor(options?: ResourceXliffOptions);
    getPath(): string | undefined;
    setPath(newPath: string): void;
    parse(xml: string): TranslationSet;
    getResources(criteria?: Record<string, unknown>): Resource[];
    addResource(res: Resource): void;
    getText(): string;
    getLines(): number;
    size(): number;
    getVersion(): string | number | undefined;
}

export declare class TranslationUnit {
    constructor(props?: Record<string, unknown>);
    [key: string]: unknown;
}

export declare class TranslationVariant {
    constructor(props?: Record<string, unknown>);
    [key: string]: unknown;
}

export declare class Location {
    constructor(props?: Record<string, unknown>);
    [key: string]: unknown;
}

export declare function walk(
    root: string,
    callback: (pathName: string) => void
): void;

export declare function convertPluralResToICU(resource: ResourcePlural): ResourceString;
export declare function convertICUToPluralRes(resource: ResourceString): ResourcePlural;

export declare function escaperFactory(...args: unknown[]): unknown;

export declare function formatLocaleParams(template: string, locale: string): string;

export declare function formatPath(
    template: string,
    parameters: Record<string, unknown> & {
        sourcepath?: string;
        locale?: string;
        resourceDir?: string;
        dir?: string;
        basename?: string;
        extension?: string;
        filename?: string;
    }
): string;

export declare function parsePath(
    template: string,
    pathname: string,
    sourceLocale?: string
): Record<string, string>;

export declare function getLocaleFromPath(template: string, pathname: string): string;

export declare function cleanString(str: string): string;
export declare function isEmpty(obj: unknown): boolean;
export declare function makeDirs(pathName: string): void;
export declare function containsActualText(str: string): boolean;
export declare function objectMap(
    object: Record<string, unknown>,
    visitor: (value: unknown, key: string) => unknown
): Record<string, unknown>;
export declare function hashKey(source: string): string;

export declare const nonBreakingTags: Record<string, boolean>;
export declare const selfClosingTags: Record<string, boolean>;
export declare const ignoreTags: Record<string, boolean>;
export declare const localizableAttributes: Record<string, Record<string, boolean>>;

export declare function getLanguagePluralCategories(language: string): string[];
