/**
 * Copyright © 2026, Box, Inc.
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

import type { FileType, Project, API, TranslationSet, ResourceString } from "loctool";
import path from "path";
import Locale from "ilib-locale";
import { parsePath, formatPath } from "ilib-tools-common";
import SectionedTextFile from "./SectionedTextFile";
import type { PseudoBundle, SectionedTextMapping } from "./types";
import micromatch from "micromatch";

/**
 * Loctool file type for text files that should be split on section headers
 * into one resource per section body (headers are delimiters only).
 */
export class SectionedTextFileType implements FileType {
    constructor(project: Project, loctoolAPI: API) {
        this.project = project;
        this.loctoolAPI = loctoolAPI;

        this.pseudo = this.loctoolAPI.newTranslationSet(project.getSourceLocale());
        this.pseudos = {};

        const locales = this.project.settings?.locales;
        if (locales) {
            for (const locale of locales) {
                const pseudo = this.loctoolAPI.getPseudoBundle(locale, this, project) as PseudoBundle | undefined;
                if (pseudo) {
                    this.pseudos[locale] = pseudo;
                }
            }
        }
    }

    private readonly project: Project;
    private readonly loctoolAPI: API;

    /** Pseudo bundles keyed by locale (debug, transliteration, etc.). */
    readonly pseudos: Record<string, PseudoBundle>;

    private readonly pseudo: TranslationSet;

    /**
     * Compiled `datatypes` key regexes, keyed by the mapping object from config.
     * Populated in {@link validateMapping} so invalid patterns fail at config time.
     */
    private readonly compiledDatatypesByMapping = new WeakMap<
        SectionedTextMapping,
        Array<{ regex: RegExp; datatype: string }>
    >();

    private static readonly extensions = [".md", ".txt"];
    getExtensions(): string[] {
        return SectionedTextFileType.extensions;
    }

    private static readonly fileTypeName = "Sectioned Text";
    name(): string {
        return SectionedTextFileType.fileTypeName;
    }

    /** Default datatype when a mapping does not specify datatype / datatypes. */
    public static readonly datatype = "x-sectioned-text";
    getDataType(): string {
        return SectionedTextFileType.datatype;
    }

    /**
     * Escape type for loctool's PseudoFactory / ilib ResBundle.
     * Datatype is a custom xliff id; pseudo needs a known content type.
     */
    getEscapeType(): string {
        return "text";
    }

    /**
     * All datatypes this plugin may emit (default plus any configured on mappings).
     */
    getDataTypes(): Record<string, string> {
        const types: Record<string, string> = {
            [SectionedTextFileType.datatype]: "string",
        };
        for (const mapping of Object.values(this.getPathMappings())) {
            if (mapping.datatype) {
                types[mapping.datatype] = "string";
            }
            if (mapping.datatypes) {
                for (const datatype of Object.values(mapping.datatypes)) {
                    types[datatype] = "string";
                }
            }
        }
        return types;
    }

    get sourceLocale() {
        return this.project.getSourceLocale();
    }

    /** Name of the project settings section specific for this plugin */
    private static readonly pluginConfigSectionId = "sectionedText";

    /**
     * Default: markdown ATX heading at the start of a line (`# …`).
     * Overridable via `settings.sectionedText.sectionHeaderRegex` or per mapping.
     */
    private static readonly defaultSectionHeaderRegex = /^# .+$/m;

    /**
     * Section-header regex for a source path: mapping override → plugin default → built-in.
     */
    getSectionHeaderRegex(pathInProject: string): RegExp {
        const mapping = this.getMappingForPath(pathInProject);
        if (mapping?.sectionHeaderRegex !== undefined) {
            return this.compileHeaderRegex(
                mapping.sectionHeaderRegex,
                `settings.sectionedText.mappings["…"].sectionHeaderRegex`
            );
        }

        const configured = this.getPluginConfig("sectionHeaderRegex");
        if (configured === undefined || configured === null) {
            return SectionedTextFileType.defaultSectionHeaderRegex;
        }
        if (typeof configured !== "string") {
            throw new Error("settings.sectionedText.sectionHeaderRegex must be a non-empty string");
        }
        return this.compileHeaderRegex(configured, "settings.sectionedText.sectionHeaderRegex");
    }

    private compileHeaderRegex(source: string, configPath: string): RegExp {
        if (source.length === 0) {
            throw new Error(`${configPath} must be a non-empty string`);
        }
        return new RegExp(source, "m");
    }

    /**
     * Resolve the XLIFF datatype for a section key under a source path.
     *
     * `datatypes` entries are tried in the order they appear in the config
     * (first match wins). Put a catch-all last for a default, e.g.
     * `".*": "x-android-appstore"`. If none match: mapping `datatype`, then
     * the plugin default {@link SectionedTextFileType.datatype}.
     */
    getDatatypeForKey(pathInProject: string, key: string): string {
        const mapping = this.getMappingForPath(pathInProject);
        if (mapping?.datatypes) {
            const compiled = this.compiledDatatypesByMapping.get(mapping) ?? [];
            // Insertion order from project.json is preserved in the compiled list.
            for (const { regex, datatype } of compiled) {
                if (regex.test(key)) {
                    return datatype;
                }
            }
        }
        if (mapping?.datatype) {
            return mapping.datatype;
        }
        return SectionedTextFileType.datatype;
    }

    handles(pathInProject: string): boolean {
        const pathMapping = this.getMappingForPath(pathInProject);
        if (!pathMapping) {
            return false;
        }

        const fileLocale = this.loctoolAPI.utils.getLocaleFromPath(
            pathMapping.template,
            pathInProject
        );
        if (fileLocale && !this.pathLocaleIndicatesSource(fileLocale)) {
            return false;
        }

        return true;
    }

    private pathLocaleIndicatesSource(fileLocale: string): boolean {
        if (this.project.isSourceLocale(fileLocale)) {
            return true;
        }
        const fromPath = new Locale(fileLocale);
        const source = new Locale(this.project.getSourceLocale());
        if (fromPath.getLanguage() !== source.getLanguage()) {
            return false;
        }
        if (!fromPath.getRegion()) {
            return true;
        }
        return false;
    }

    write(): void {
        // Files are localized individually; no aggregated resource write.
    }

    private readonly files: Record<string, SectionedTextFile> = {};

    newFile(pathInProject: string): SectionedTextFile {
        if (this.files[pathInProject]) {
            throw new Error(`Attempt to create a file that already exists: ${pathInProject}`);
        }

        const actualPath = path.join(this.project.getRoot(), pathInProject);

        this.files[pathInProject] = new SectionedTextFile(actualPath, pathInProject, this);

        return this.files[pathInProject];
    }

    /**
     * True when this locale is the project's primary pseudo locale and nopseudo is set.
     */
    isNopseudoLocale(locale: string): boolean {
        const projectWithExtras = this.project as Project & { pseudoLocale?: string };
        return locale === projectWithExtras.pseudoLocale && !!this.project.settings?.nopseudo;
    }

    private static readonly defaultPathMappings: Record<string, SectionedTextMapping> = {
        // .txt only so this plugin does not claim every markdown file when
        // used alongside ilib-loctool-markdown (or similar). Map `.md` explicitly.
        "**/*.txt": {
            template: "[dir]/[locale]/[filename]",
        },
    };

    private getPluginConfig(section: string): unknown {
        const pluginSettings = this.project.settings?.[SectionedTextFileType.pluginConfigSectionId];
        if (!pluginSettings || typeof pluginSettings !== "object") {
            return undefined;
        }
        return (pluginSettings as Record<string, unknown>)[section];
    }

    private getPathMappings(): Record<string, SectionedTextMapping> {
        const mappings: unknown = this.getPluginConfig("mappings");

        if (!mappings) {
            return SectionedTextFileType.defaultPathMappings;
        }

        if (!Object.keys(mappings).length) {
            throw new Error("Path mappings for sectioned text files must contain at least one entry");
        }

        for (const [pattern, mapping] of Object.entries(mappings) as [string, unknown][]) {
            this.validateMapping(pattern, mapping);
        }

        return mappings as Record<string, SectionedTextMapping>;
    }

    private validateMapping(pattern: string, mapping: unknown): asserts mapping is SectionedTextMapping {
        if (!(mapping && typeof mapping === "object" && "template" in mapping)) {
            throw new Error(`Path mapping for pattern ${pattern} is missing a template`);
        }
        const m = mapping as Record<string, unknown>;
        if (typeof m.template !== "string" || m.template.length === 0) {
            throw new Error(`Path mapping for pattern ${pattern} is missing a template`);
        }
        if (m.sectionHeaderRegex !== undefined && typeof m.sectionHeaderRegex !== "string") {
            throw new Error(
                `Path mapping for pattern ${pattern}: sectionHeaderRegex must be a string when present`
            );
        }
        if (m.datatype !== undefined && (typeof m.datatype !== "string" || m.datatype.length === 0)) {
            throw new Error(`Path mapping for pattern ${pattern}: datatype must be a non-empty string`);
        }
        if (m.datatypes !== undefined) {
            if (!m.datatypes || typeof m.datatypes !== "object" || Array.isArray(m.datatypes)) {
                throw new Error(
                    `Path mapping for pattern ${pattern}: datatypes must be an object of regex → datatype`
                );
            }
            const compiled: Array<{ regex: RegExp; datatype: string }> = [];
            for (const [keyPattern, datatype] of Object.entries(m.datatypes as Record<string, unknown>)) {
                if (typeof datatype !== "string" || datatype.length === 0) {
                    throw new Error(
                        `Path mapping for pattern ${pattern}: datatypes["${keyPattern}"] must be a non-empty string`
                    );
                }
                try {
                    compiled.push({ regex: new RegExp(keyPattern), datatype });
                } catch (err) {
                    const detail = err instanceof Error ? err.message : String(err);
                    throw new Error(
                        `Path mapping for pattern ${pattern}: datatypes key "${keyPattern}" is not a valid regex (${detail})`
                    );
                }
            }
            this.compiledDatatypesByMapping.set(m as SectionedTextMapping, compiled);
        }
    }

    getMappingForPath(pathInProject: string): SectionedTextMapping | undefined {
        return Object.entries(this.getPathMappings()).find(([pattern]) =>
            micromatch.isMatch(pathInProject, pattern)
        )?.[1];
    }

    /**
     * Absolute localized output path for a source path and loctool locale,
     * applying path mappings and any project localeMap.
     */
    getLocalizedPath(pathInProject: string, loctoolLocale: string): string {
        const outputLocale = this.getOutputLocale(loctoolLocale);

        const mapping = this.getMappingForPath(pathInProject);
        if (!mapping) {
            throw new Error(`No applicable path mapping found for path: ${pathInProject}`);
        }

        const parsed = parsePath(mapping.template, pathInProject, this.sourceLocale);

        const relativePath = formatPath(mapping.template, {
            ...parsed,
            sourcepath: pathInProject,
            locale: outputLocale,
        });

        return path.join(this.project.getRoot(), relativePath);
    }

    private getOutputLocale(loctoolLocale: string): string {
        const mapped = this.project.settings?.localeMap?.[loctoolLocale];
        if (typeof mapped === "string" && mapped.length > 0) {
            return mapped;
        }
        return loctoolLocale;
    }

    /**
     * Create a ResourceString for this plugin's project.
     * Callers should pass `datatype` from {@link getDatatypeForKey} when extracting.
     */
    newResource(options: {
        key: string;
        source?: string;
        sourceLocale?: string;
        comment?: string;
        pathName?: string;
        index?: number;
        datatype?: string;
    }): ResourceString {
        return this.loctoolAPI.newResource({
            resType: "string",
            key: options.key,
            source: options.source,
            sourceLocale: options.sourceLocale ?? this.sourceLocale,
            comment: options.comment,
            project: this.project.getProjectId(),
            pathName: options.pathName,
            state: "new",
            datatype: options.datatype ?? this.getDataType(),
            index: options.index,
        });
    }

    /** Empty translation set for the project's source locale. */
    newTranslationSet(): TranslationSet<ResourceString> {
        return this.loctoolAPI.newTranslationSet<ResourceString>(this.sourceLocale);
    }

    getExtracted(): TranslationSet {
        const translationSet = this.loctoolAPI.newTranslationSet(this.sourceLocale);

        for (const pathInProject in this.files) {
            const file = this.files[pathInProject];
            translationSet.addSet(file.getTranslationSet());
        }

        return translationSet;
    }

    // @ts-expect-error -- noop; sets come from files via getExtracted
    addSet(set: TranslationSet): void {
        // no-op
    }

    getNew(): TranslationSet {
        return this.getExtracted();
    }

    getPseudo(): TranslationSet {
        return this.pseudo;
    }

    getResourceTypes() {
        const types: Record<string, string> = {};
        for (const datatype of Object.keys(this.getDataTypes())) {
            types[datatype] = "ResourceString";
        }
        return types;
    }
}

export default SectionedTextFileType;
