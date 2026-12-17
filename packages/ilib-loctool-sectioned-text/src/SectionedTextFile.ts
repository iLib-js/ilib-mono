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

import type { File, ResourceString, TranslationSet } from "loctool";
import fs from "fs";
import path from "path";
import type { SectionedTextType, SectionUnit } from "./types";

/**
 * Plain text / markdown-like file split on section headers into one resource per body.
 *
 * Headers are delimiters only (not translated). Preamble before the first header is ignored.
 */
export class SectionedTextFile implements File {
    private readonly sourceFilePath: string;
    private readonly pathInProject: string;
    private readonly type: SectionedTextType;
    private sourceContent?: string;
    private units?: SectionUnit[];
    private translationSet?: TranslationSet<ResourceString>;
    private resourceIndex = 0;

    constructor(sourceFilePath: string, pathInProject: string, type: SectionedTextType) {
        this.sourceFilePath = sourceFilePath;
        this.pathInProject = pathInProject;
        this.type = type;
    }

    /**
     * Absolute path for the localized file for the given loctool locale.
     */
    getLocalizedPath(locale: string): string {
        return this.type.getLocalizedPath(this.pathInProject, locale);
    }

    /**
     * Resource key for a section: project-relative path (slashes → `_`) + `_` + header.
     * Keeps loctool's hashKey unchanged while avoiding cross-file header collisions.
     */
    private makeResourceKey(header: string): string {
        return `${this.pathInProject.replace(/[/\\]/g, "_")}_${header}`;
    }

    /**
     * Split file contents on the configured section-header regex.
     * Each match is a section key; text until the next match (or EOF) is the body.
     */
    extract(): void {
        this.sourceContent = fs.readFileSync(this.sourceFilePath, "utf-8");

        const sectionHeaderRegex = this.type.getSectionHeaderRegex(this.pathInProject);
        const flags = sectionHeaderRegex.flags.includes("g")
            ? sectionHeaderRegex.flags
            : `${sectionHeaderRegex.flags}g`;
        const regex = new RegExp(sectionHeaderRegex.source, flags);
        const matches = Array.from(this.sourceContent.matchAll(regex));

        this.units = matches.map((match, index) => {
            const header = match[0].trim();
            const headerEnd = (match.index ?? 0) + match[0].length;
            const nextStart =
                index + 1 < matches.length
                    ? (matches[index + 1].index ?? this.sourceContent!.length)
                    : this.sourceContent!.length;
            let body = this.sourceContent!.slice(headerEnd, nextStart);
            // Drop the newline that terminates the header line.
            if (body.startsWith("\r\n")) {
                body = body.slice(2);
            } else if (body.startsWith("\n")) {
                body = body.slice(1);
            }

            return {
                header,
                resource: this.type.newResource({
                    // Path-prefixed so identical headers in different files do not collide
                    // in loctool's hashKey (project+locale+key+datatype). Headers are
                    // assumed unique within a single file.
                    key: this.makeResourceKey(header),
                    source: body,
                    pathName: this.pathInProject,
                    index: this.resourceIndex++,
                    datatype: this.type.getDatatypeForKey(this.pathInProject, header),
                }),
            };
        });

        this.translationSet = this.type.newTranslationSet();
        this.translationSet.addAll(this.units.map((unit) => unit.resource));
    }

    getTranslationSet(): TranslationSet {
        if (!this.translationSet) {
            throw new Error(`File not extracted yet: ${this.sourceFilePath}`);
        }
        return this.translationSet;
    }

    write(): void {
        // Source files are not modified during extraction; localized output is written in localize().
    }

    /**
     * Reassemble section headers with localized bodies and write one file per locale.
     */
    localize(translations: TranslationSet, locales: string[]): void {
        if (this.sourceContent === undefined || !this.units) {
            throw new Error(`File not extracted yet: ${this.sourceFilePath}`);
        }

        for (const locale of locales) {
            const content = this.units
                .map((unit) => {
                    const body = this.resolveLocalizedBody(unit, locale, translations);
                    return `${unit.header}\n${body}`;
                })
                .join("");

            const localizedPath = this.getLocalizedPath(locale);
            fs.mkdirSync(path.dirname(localizedPath), { recursive: true });
            fs.writeFileSync(localizedPath, content, "utf-8");
        }
    }

    /**
     * Choose the body text for a section in a target locale:
     * explicit translation → pseudo/transliteration → source fallback.
     */
    private resolveLocalizedBody(unit: SectionUnit, locale: string, translations: TranslationSet): string {
        const { resource } = unit;
        const source = resource.getSource();

        const direct = translations.get(resource.hashKeyForTranslation(locale)) as ResourceString | undefined;
        if (direct) {
            return direct.getTarget();
        }

        if (this.type.isNopseudoLocale(locale)) {
            return source;
        }

        const pseudo = this.type.pseudos[locale];
        if (pseudo) {
            const pseudoSourceLocale = pseudo.getPseudoSourceLocale?.() ?? this.type.sourceLocale;
            if (pseudoSourceLocale !== this.type.sourceLocale) {
                // Transliteration (e.g. zh-Hans-CN → zh-Hant-TW): transform the base locale's target.
                const base = translations.get(
                    resource.hashKeyForTranslation(pseudoSourceLocale)
                ) as ResourceString | undefined;
                const text = base ? base.getTarget() : source;
                return pseudo.getString(text);
            }
            // Debug pseudo from English/source.
            return pseudo.getString(source);
        }

        return source;
    }
}

export default SectionedTextFile;
