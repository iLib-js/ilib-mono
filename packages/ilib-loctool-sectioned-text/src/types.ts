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

import type { ResourceString, TranslationSet } from "loctool";

/** Minimal shape of loctool pseudo bundles used during localization. */
export type PseudoBundle = {
    getString: (source: string) => string;
    getPseudoSourceLocale?: () => string;
};

/**
 * One path mapping under `settings.sectionedText.mappings`.
 *
 * - `template` — localized output path template (required)
 * - `sectionHeaderRegex` — optional override of the plugin default header regex
 * - `datatype` — optional shorthand when every section shares one datatype
 * - `datatypes` — key-regex → datatype; tried in config order (first match wins).
 *   Use a trailing `".*": "x-…"` entry as the default for unmatched keys.
 */
export type SectionedTextMapping = {
    template: string;
    sectionHeaderRegex?: string;
    datatype?: string;
    datatypes?: Record<string, string>;
};

/**
 * Subset of the sectioned-text file type that a file needs.
 * Shared so File and FileType do not import each other for types.
 */
export type SectionedTextType = {
    readonly sourceLocale: string;
    readonly pseudos: Record<string, PseudoBundle>;
    getLocalizedPath(pathInProject: string, loctoolLocale: string): string;
    getSectionHeaderRegex(pathInProject: string): RegExp;
    getDatatypeForKey(pathInProject: string, key: string): string;
    newResource(options: {
        key: string;
        source?: string;
        sourceLocale?: string;
        comment?: string;
        pathName?: string;
        index?: number;
        datatype?: string;
    }): ResourceString;
    newTranslationSet(): TranslationSet<ResourceString>;
    isNopseudoLocale(locale: string): boolean;
};

/**
 * One section of a sectioned text file.
 * The resource key is path-prefixed header (`path_with_underscores_# Header`);
 * the body is the localizable source. The raw header is kept for reassembly.
 */
export type SectionUnit = {
    /** Exact header line used when reassembling the file. */
    header: string;
    /** Intermediate representation of this section's localizable body. */
    resource: ResourceString;
};
