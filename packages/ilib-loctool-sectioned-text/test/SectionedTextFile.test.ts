/**
 * Copyright © 2026 Box, Inc.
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

import fs from "fs";
import path from "path";
import type { Resource, ResourceString, TranslationSet } from "loctool";
import CustomProject from "loctool/lib/CustomProject.js";
import ResourceStringClass from "loctool/lib/ResourceString.js";
import { FSSnapshot } from "ilib-internal";
import SectionedTextFile from "../src/SectionedTextFile";
import SectionedTextFileType from "../src/SectionedTextFileType";

const testfilesDir = path.join(__dirname, "testfiles");
let fsSnapshot: FSSnapshot;

type ProjectSettings = {
    locales?: string[];
    localeMap?: Record<string, string>;
    sectionedText?: {
        sectionHeaderRegex?: string;
        mappings?: Record<
            string,
            {
                template: string;
                sectionHeaderRegex?: string;
                datatype?: string;
                datatypes?: Record<string, string>;
            }
        >;
    };
};

type TestContext = {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    project: any;
    fileType: SectionedTextFileType;
    file: SectionedTextFile;
};

// CustomProject extends Project at runtime; loctool types don't reflect this
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function createFileType(project: any): SectionedTextFileType {
    return new SectionedTextFileType(project, project.getAPI());
}

/**
 * Pseudo styles under test:
 * - zxx-XX: regular debug (Latin → accented)
 * - zxx-Hans-XX: debug-han-simplified (Latin → Hans-looking chars for font tests)
 * - zh-Hant-TW / zh-Hant-HK: transliterate prior zh-Hans-CN translations (OpenCC)
 */
const defaultPseudoLocales = {
    "zxx-XX": "debug",
    "zxx-Hans-XX": "debug-han-simplified",
    "zh-Hant-TW": "chinese-traditional-tw",
    "zh-Hant-HK": "chinese-traditional-hk",
} as const;

function createProject(sourceLocale: string = "en-US", settings: ProjectSettings = {}): unknown {
    // Plugin default mappings are **/*.txt only; File unit tests still use .md fixtures,
    // so the harness maps both unless the caller supplies its own mappings.
    return new CustomProject(
        {
            sourceLocale,
            id: "sectioned-text-file-test",
            plugins: [],
            pseudoLocale: defaultPseudoLocales,
        },
        testfilesDir,
        {
            // zh-Hans-CN must be present alongside zh-Hant-* for traditional transliteration.
            locales: ["fr-FR", "de-DE", "zxx-XX", "zxx-Hans-XX", "zh-Hans-CN", "zh-Hant-TW", "zh-Hant-HK"],
            ...settings,
            sectionedText: {
                mappings: {
                    "**/*.{md,txt}": {
                        template: "[dir]/[locale]/[filename]",
                    },
                },
                ...settings.sectionedText,
            },
        }
    );
}

function createContext(
    pathInProject: string,
    options: { sourceLocale?: string; settings?: ProjectSettings } = {}
): TestContext {
    const project = createProject(options.sourceLocale, options.settings);
    const fileType = createFileType(project);
    const file = fileType.newFile(pathInProject);
    return { project, fileType, file };
}

/** Matches SectionedTextFile.makeResourceKey: path slashes → `_`, then `_` + header. */
function resourceKey(pathInProject: string, header: string): string {
    return `${pathInProject.replace(/[/\\]/g, "_")}_${header}`;
}

function newTranslationSet(project: TestContext["project"]): TranslationSet {
    return project.getAPI().newTranslationSet(project.getSourceLocale()) as TranslationSet;
}

function addTranslation(
    project: TestContext["project"],
    set: TranslationSet,
    props: { key: string; source: string; target: string; targetLocale: string }
): void {
    set.add(
        project.getAPI().newResource({
            resType: "string",
            key: props.key,
            source: props.source,
            sourceLocale: project.getSourceLocale(),
            target: props.target,
            targetLocale: props.targetLocale,
            project: project.getProjectId(),
            datatype: "x-sectioned-text",
        })
    );
}

type PseudoBundle = {
    getString: (s: string) => string;
    getPseudoSourceLocale?: () => string;
};

/**
 * Expected pseudo body for a string in the given pseudo locale,
 * using loctool's own pseudo bundle (same path localize should use).
 */
function getPseudoBundle(ctx: TestContext, locale: string): PseudoBundle {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const pseudo = ctx.project.getAPI().getPseudoBundle(locale, ctx.fileType, ctx.project) as
        | PseudoBundle
        | undefined;
    expect(pseudo).toBeTruthy();
    return pseudo!;
}

function getPseudoBody(ctx: TestContext, locale: string, source: string): string {
    return getPseudoBundle(ctx, locale).getString(source);
}

function expectAllResourceStrings(resources: Resource[]): asserts resources is ResourceString[] {
    expect(resources.length).toBeGreaterThan(0);
    for (const resource of resources) {
        expect(resource).toBeInstanceOf(ResourceStringClass);
        expect(resource.getType()).toBe("string");
    }
}

beforeEach(() => {
    fsSnapshot = FSSnapshot.create([testfilesDir]);
});

afterEach(() => {
    fsSnapshot.restore();
});

describe("SectionedTextFile", () => {
    describe("getLocalizedPath", () => {
        test("should build a localized path from the filetype mapping", () => {
            const { file } = createContext("Android.md");
            expect(file.getLocalizedPath("fr-FR")).toBe(path.join(testfilesDir, "fr-FR", "Android.md"));
        });

        test("should apply localeMap from project settings", () => {
            const { file } = createContext("Android.md", {
                settings: {
                    localeMap: {
                        "fr-FR": "fr",
                    },
                },
            });
            expect(file.getLocalizedPath("fr-FR")).toBe(path.join(testfilesDir, "fr", "Android.md"));
        });
    });

    describe("extract", () => {
        test("should throw when the file does not exist", () => {
            const { file } = createContext("does-not-exist.md");
            expect(() => file.extract()).toThrow();
        });

        test("should extract one resource per section from Android.md", () => {
            const { file } = createContext("Android.md");
            file.extract();

            const resources = file.getTranslationSet().getAll();
            expectAllResourceStrings(resources);
            expect(resources).toHaveLength(2);
            expect(resources[0].getKey()).toBe(resourceKey("Android.md", "# Android 7.9"));
            expect(resources[0].getSource()).toBe("\n- New feature A\n- Bug fix B\n\n");
            expect(resources[0].getSourceLocale()).toBe("en-US");
            expect(resources[0].getPath()).toBe("Android.md");
            expect(resources[0].getDataType()).toBe("x-sectioned-text");
            expect(resources[1].getKey()).toBe(resourceKey("Android.md", "# Android 7.8"));
            expect(resources[1].getSource()).toBe("\n- Older feature C\n");
            expect(resources[1].getSourceLocale()).toBe("en-US");
            expect(resources[1].getPath()).toBe("Android.md");
            expect(resources[1].getDataType()).toBe("x-sectioned-text");
        });

        test("should prefix keys with the path so identical headers in different files do not collide", () => {
            const android = createContext("Android.md");
            const notes = createContext("notes.txt");
            android.file.extract();
            notes.file.extract();

            const androidKeys = android.file.getTranslationSet().getAll().map((r) => r.getKey());
            const notesKeys = notes.file.getTranslationSet().getAll().map((r) => r.getKey());

            expect(androidKeys[0]).toBe(resourceKey("Android.md", "# Android 7.9"));
            expect(notesKeys[0]).toBe(resourceKey("notes.txt", "# Notes 1"));
            expect(new Set([...androidKeys, ...notesKeys]).size).toBe(androidKeys.length + notesKeys.length);
        });

        test("should extract a single section file", () => {
            const { file } = createContext("single-section.md");
            file.extract();

            const resources = file.getTranslationSet().getAll();
            expectAllResourceStrings(resources);
            expect(resources).toHaveLength(1);
            expect(resources[0].getKey()).toBe(resourceKey("single-section.md", "# Android 8.0"));
            expect(resources[0].getSource()).toBe("\n- Only one section\n");
        });

        test("should extract zero resources from an empty file", () => {
            const { file } = createContext("empty.md");
            file.extract();
            expect(file.getTranslationSet().size()).toBe(0);
        });

        test("should extract zero resources when there are no headers", () => {
            const { file } = createContext("no-headers.md");
            file.extract();
            expect(file.getTranslationSet().size()).toBe(0);
        });

        test("should ignore preamble text before the first header", () => {
            const { file } = createContext("preamble-and-sections.md");
            file.extract();

            const resources = file.getTranslationSet().getAll();
            expectAllResourceStrings(resources);
            expect(resources).toHaveLength(2);
            expect(resources[0].getKey()).toBe(resourceKey("preamble-and-sections.md", "# Section One"));
            expect(resources[0].getSource()).toBe("\nBody one.\n\n");
            expect(resources[1].getKey()).toBe(resourceKey("preamble-and-sections.md", "# Section Two"));
            expect(resources[1].getSource()).toBe("\nBody two.\n");
        });

        test("should extract sections from a txt fixture", () => {
            const { file } = createContext("notes.txt");
            file.extract();

            const resources = file.getTranslationSet().getAll();
            expectAllResourceStrings(resources);
            expect(resources).toHaveLength(2);
            expect(resources[0].getKey()).toBe(resourceKey("notes.txt", "# Notes 1"));
            expect(resources[0].getSource()).toBe("\nFirst note body.\n\n");
            expect(resources[1].getKey()).toBe(resourceKey("notes.txt", "# Notes 2"));
            expect(resources[1].getSource()).toBe("\nSecond note body.\n");
        });

        test("should use a custom section header regex from project settings", () => {
            const { file } = createContext("Android.md", {
                settings: {
                    sectionedText: {
                        sectionHeaderRegex: "^# Android .+$",
                    },
                },
            });
            file.extract();

            const resources = file.getTranslationSet().getAll();
            expectAllResourceStrings(resources);
            expect(resources).toHaveLength(2);
            expect(resources[0].getKey()).toBe(resourceKey("Android.md", "# Android 7.9"));
            expect(resources[1].getKey()).toBe(resourceKey("Android.md", "# Android 7.8"));
        });

        test("should use a mapping-level sectionHeaderRegex and datatype", () => {
            const { file } = createContext("Android.md", {
                settings: {
                    sectionedText: {
                        mappings: {
                            "Android.md": {
                                template: "[dir]/[locale]/[filename]",
                                sectionHeaderRegex: "^# Android .+$",
                                datatype: "x-android-whatsnew",
                            },
                        },
                    },
                },
            });
            file.extract();

            const resources = file.getTranslationSet().getAll();
            expectAllResourceStrings(resources);
            expect(resources).toHaveLength(2);
            expect(resources[0].getDataType()).toBe("x-android-whatsnew");
            expect(resources[1].getDataType()).toBe("x-android-whatsnew");
        });

        test("should assign per-section datatypes from mapping datatypes regexes", () => {
            const { file } = createContext("Android.md", {
                settings: {
                    sectionedText: {
                        mappings: {
                            "Android.md": {
                                template: "[dir]/[locale]/[filename]",
                                datatypes: {
                                    "^# Android 7\\.9": "x-android-whatsnew-current",
                                    "^# Android ": "x-android-whatsnew",
                                },
                            },
                        },
                    },
                },
            });
            file.extract();

            const resources = file.getTranslationSet().getAll();
            expectAllResourceStrings(resources);
            expect(resources[0].getKey()).toBe(resourceKey("Android.md", "# Android 7.9"));
            expect(resources[0].getDataType()).toBe("x-android-whatsnew-current");
            expect(resources[1].getKey()).toBe(resourceKey("Android.md", "# Android 7.8"));
            expect(resources[1].getDataType()).toBe("x-android-whatsnew");
        });

        test("should use the project source locale on each resource", () => {
            const { file } = createContext("single-section.md", { sourceLocale: "en-GB" });
            file.extract();

            const resources = file.getTranslationSet().getAll();
            expectAllResourceStrings(resources);
            expect(resources[0].getSourceLocale()).toBe("en-GB");
        });
    });

    describe("getTranslationSet", () => {
        test("should throw if called before extraction", () => {
            const { file } = createContext("Android.md");
            expect(() => file.getTranslationSet()).toThrow(/not extracted yet/);
        });

        test("should return a translation set populated from extracted sections", () => {
            const { file } = createContext("Android.md");
            file.extract();
            expect(file.getTranslationSet().size()).toBe(2);
        });

        test("should contain only ResourceString instances", () => {
            const { file } = createContext("Android.md");
            file.extract();
            expectAllResourceStrings(file.getTranslationSet().getAll());
        });
    });

    describe("write", () => {
        test("should leave the source file unchanged after extraction", () => {
            const sourcePath = path.join(testfilesDir, "Android.md");
            const before = fs.readFileSync(sourcePath, "utf-8");
            const { file } = createContext("Android.md");
            file.extract();
            file.write();
            expect(fs.readFileSync(sourcePath, "utf-8")).toBe(before);
        });
    });

    describe("localize", () => {
        test("should throw if called before extraction", () => {
            const { project, file } = createContext("Android.md");
            expect(() => file.localize(newTranslationSet(project), ["fr-FR"])).toThrow(/not extracted yet/);
        });

        test("should write a localized file for each requested locale", () => {
            const { project, file } = createContext("Android.md");
            file.extract();

            const translations = newTranslationSet(project);
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.9"),
                source: "\n- New feature A\n- Bug fix B\n\n",
                target: "\n- Nouvelle fonctionnalité A\n- Correction B\n\n",
                targetLocale: "fr-FR",
            });
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.8"),
                source: "\n- Older feature C\n",
                target: "\n- Ancienne fonctionnalité C\n",
                targetLocale: "fr-FR",
            });
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.9"),
                source: "\n- New feature A\n- Bug fix B\n\n",
                target: "\n- Neues Feature A\n- Bugfix B\n\n",
                targetLocale: "de-DE",
            });
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.8"),
                source: "\n- Older feature C\n",
                target: "\n- Älteres Feature C\n",
                targetLocale: "de-DE",
            });

            file.localize(translations, ["fr-FR", "de-DE"]);

            expect(fs.existsSync(file.getLocalizedPath("fr-FR"))).toBe(true);
            expect(fs.existsSync(file.getLocalizedPath("de-DE"))).toBe(true);
        });

        test("should reassemble headers with translated bodies and leave headers untranslated", () => {
            const { project, file } = createContext("Android.md");
            file.extract();

            const translations = newTranslationSet(project);
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.9"),
                source: "\n- New feature A\n- Bug fix B\n\n",
                target: "\n- Nouvelle fonctionnalité A\n- Correction B\n\n",
                targetLocale: "fr-FR",
            });
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.8"),
                source: "\n- Older feature C\n",
                target: "\n- Ancienne fonctionnalité C\n",
                targetLocale: "fr-FR",
            });

            file.localize(translations, ["fr-FR"]);

            const content = fs.readFileSync(file.getLocalizedPath("fr-FR"), "utf-8");
            expect(content).toBe(
                "# Android 7.9\n" +
                    "\n- Nouvelle fonctionnalité A\n- Correction B\n\n" +
                    "# Android 7.8\n" +
                    "\n- Ancienne fonctionnalité C\n"
            );
        });

        test("should fall back to the source body when a section has no translation", () => {
            const { project, file } = createContext("Android.md");
            file.extract();

            const translations = newTranslationSet(project);
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.9"),
                source: "\n- New feature A\n- Bug fix B\n\n",
                target: "\n- Nouvelle fonctionnalité A\n- Correction B\n\n",
                targetLocale: "fr-FR",
            });
            // deliberately omit translation for "# Android 7.8"

            file.localize(translations, ["fr-FR"]);

            const content = fs.readFileSync(file.getLocalizedPath("fr-FR"), "utf-8");
            expect(content).toBe(
                "# Android 7.9\n" +
                    "\n- Nouvelle fonctionnalité A\n- Correction B\n\n" +
                    "# Android 7.8\n" +
                    "\n- Older feature C\n"
            );
        });

        test("should create parent directories for the localized path when needed", () => {
            const { project, file } = createContext("Android.md");
            file.extract();

            const translations = newTranslationSet(project);
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.9"),
                source: "\n- New feature A\n- Bug fix B\n\n",
                target: "\n- FR 7.9\n\n",
                targetLocale: "fr-FR",
            });
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.8"),
                source: "\n- Older feature C\n",
                target: "\n- FR 7.8\n",
                targetLocale: "fr-FR",
            });

            const localizedPath = file.getLocalizedPath("fr-FR");
            expect(fs.existsSync(path.dirname(localizedPath))).toBe(false);

            file.localize(translations, ["fr-FR"]);

            expect(fs.existsSync(path.dirname(localizedPath))).toBe(true);
            expect(fs.existsSync(localizedPath)).toBe(true);
        });

        test("should write an empty file when there are no sections", () => {
            const { project, file } = createContext("no-headers.md");
            file.extract();

            file.localize(newTranslationSet(project), ["fr-FR"]);

            expect(fs.readFileSync(file.getLocalizedPath("fr-FR"), "utf-8")).toBe("");
        });

        test("should omit preamble text from localized output", () => {
            const { project, file } = createContext("preamble-and-sections.md");
            file.extract();

            const translations = newTranslationSet(project);
            addTranslation(project, translations, {
                key: resourceKey("preamble-and-sections.md", "# Section One"),
                source: "\nBody one.\n\n",
                target: "\nCorps un.\n\n",
                targetLocale: "fr-FR",
            });
            addTranslation(project, translations, {
                key: resourceKey("preamble-and-sections.md", "# Section Two"),
                source: "\nBody two.\n",
                target: "\nCorps deux.\n",
                targetLocale: "fr-FR",
            });

            file.localize(translations, ["fr-FR"]);

            const content = fs.readFileSync(file.getLocalizedPath("fr-FR"), "utf-8");
            expect(content).toBe("# Section One\n\nCorps un.\n\n# Section Two\n\nCorps deux.\n");
            expect(content).not.toContain("Intro text before any header");
        });

        test("should not modify the source file", () => {
            const sourcePath = path.join(testfilesDir, "Android.md");
            const before = fs.readFileSync(sourcePath, "utf-8");
            const { project, file } = createContext("Android.md");
            file.extract();

            const translations = newTranslationSet(project);
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.9"),
                source: "\n- New feature A\n- Bug fix B\n\n",
                target: "\n- FR body\n\n",
                targetLocale: "fr-FR",
            });
            addTranslation(project, translations, {
                key: resourceKey("Android.md", "# Android 7.8"),
                source: "\n- Older feature C\n",
                target: "\n- FR older\n",
                targetLocale: "fr-FR",
            });

            file.localize(translations, ["fr-FR"]);

            expect(fs.readFileSync(sourcePath, "utf-8")).toBe(before);
        });

        test("should localize txt fixtures the same way as md", () => {
            const { project, file } = createContext("notes.txt");
            file.extract();

            const translations = newTranslationSet(project);
            addTranslation(project, translations, {
                key: resourceKey("notes.txt", "# Notes 1"),
                source: "\nFirst note body.\n\n",
                target: "\nPremier corps.\n\n",
                targetLocale: "fr-FR",
            });
            addTranslation(project, translations, {
                key: resourceKey("notes.txt", "# Notes 2"),
                source: "\nSecond note body.\n",
                target: "\nDeuxième corps.\n",
                targetLocale: "fr-FR",
            });

            file.localize(translations, ["fr-FR"]);

            expect(fs.readFileSync(file.getLocalizedPath("fr-FR"), "utf-8")).toBe(
                "# Notes 1\n\nPremier corps.\n\n# Notes 2\n\nDeuxième corps.\n"
            );
        });

        test("should use localeMap when writing the localized path", () => {
            const { project, file } = createContext("single-section.md", {
                settings: {
                    localeMap: {
                        "fr-FR": "fr",
                    },
                },
            });
            file.extract();

            const translations = newTranslationSet(project);
            addTranslation(project, translations, {
                key: resourceKey("single-section.md", "# Android 8.0"),
                source: "\n- Only one section\n",
                target: "\n- Une seule section\n",
                targetLocale: "fr-FR",
            });

            file.localize(translations, ["fr-FR"]);

            const mappedPath = path.join(testfilesDir, "fr", "single-section.md");
            expect(fs.existsSync(mappedPath)).toBe(true);
            expect(fs.readFileSync(mappedPath, "utf-8")).toBe("# Android 8.0\n\n- Une seule section\n");
        });

        test("should write regular debug pseudo for zxx-XX when no translation exists", () => {
            const ctx = createContext("single-section.md");
            ctx.file.extract();

            const source = "\n- Only one section\n";
            const expectedBody = getPseudoBody(ctx, "zxx-XX", source);

            ctx.file.localize(newTranslationSet(ctx.project), ["zxx-XX"]);

            expect(fs.readFileSync(ctx.file.getLocalizedPath("zxx-XX"), "utf-8")).toBe(
                `# Android 8.0\n${expectedBody}`
            );
            // Regular debug is accented Latin, not Han.
            expect(expectedBody).not.toEqual(getPseudoBody(ctx, "zxx-Hans-XX", source));
        });

        test("should write Chinese simplified debug pseudo for zxx-Hans-XX when no translation exists", () => {
            const ctx = createContext("single-section.md");
            ctx.file.extract();

            const source = "\n- Only one section\n";
            const expectedBody = getPseudoBody(ctx, "zxx-Hans-XX", source);

            ctx.file.localize(newTranslationSet(ctx.project), ["zxx-Hans-XX"]);

            expect(fs.readFileSync(ctx.file.getLocalizedPath("zxx-Hans-XX"), "utf-8")).toBe(
                `# Android 8.0\n${expectedBody}`
            );
        });

        test("should transliterate zh-Hans-CN translations into zh-Hant-TW", () => {
            const ctx = createContext("single-section.md");
            ctx.file.extract();

            const englishSource = "\n- Only one section\n";
            const simplifiedTarget = "\n- 只是一个部分\n";
            const hantBundle = getPseudoBundle(ctx, "zh-Hant-TW");
            expect(hantBundle.getPseudoSourceLocale?.()).toBe("zh-Hans-CN");

            const translations = newTranslationSet(ctx.project);
            addTranslation(ctx.project, translations, {
                key: resourceKey("single-section.md", "# Android 8.0"),
                source: englishSource,
                target: simplifiedTarget,
                targetLocale: "zh-Hans-CN",
            });

            // Both locales in one localize run, as required for transliteration.
            ctx.file.localize(translations, ["zh-Hans-CN", "zh-Hant-TW"]);

            expect(fs.readFileSync(ctx.file.getLocalizedPath("zh-Hans-CN"), "utf-8")).toBe(
                `# Android 8.0\n${simplifiedTarget}`
            );
            expect(fs.readFileSync(ctx.file.getLocalizedPath("zh-Hant-TW"), "utf-8")).toBe(
                `# Android 8.0\n${hantBundle.getString(simplifiedTarget)}`
            );
            expect(fs.readFileSync(ctx.file.getLocalizedPath("zh-Hant-TW"), "utf-8")).toBe(
                "# Android 8.0\n\n- 只是一個部分\n"
            );
        });

        test("should use Taiwan vs Hong Kong traditional styles from the same simplified translation", () => {
            const ctx = createContext("single-section.md");
            ctx.file.extract();

            const englishSource = "\n- Only one section\n";
            // 软件 → 軟體 (TW) vs 軟件 (HK)
            const simplifiedTarget = "\n- 新功能 A\n- 软件修复 B\n";
            const twBody = getPseudoBody(ctx, "zh-Hant-TW", simplifiedTarget);
            const hkBody = getPseudoBody(ctx, "zh-Hant-HK", simplifiedTarget);
            expect(twBody).toBe("\n- 新功能 A\n- 軟體修復 B\n");
            expect(hkBody).toBe("\n- 新功能 A\n- 軟件修復 B\n");
            expect(twBody).not.toEqual(hkBody);

            const translations = newTranslationSet(ctx.project);
            addTranslation(ctx.project, translations, {
                key: resourceKey("single-section.md", "# Android 8.0"),
                source: englishSource,
                target: simplifiedTarget,
                targetLocale: "zh-Hans-CN",
            });

            ctx.file.localize(translations, ["zh-Hans-CN", "zh-Hant-TW", "zh-Hant-HK"]);

            expect(fs.readFileSync(ctx.file.getLocalizedPath("zh-Hant-TW"), "utf-8")).toBe(
                `# Android 8.0\n${twBody}`
            );
            expect(fs.readFileSync(ctx.file.getLocalizedPath("zh-Hant-HK"), "utf-8")).toBe(
                `# Android 8.0\n${hkBody}`
            );
        });

        test("should transliterate every section from zh-Hans-CN into zh-Hant-TW", () => {
            const ctx = createContext("Android.md");
            ctx.file.extract();

            const simplified = {
                "# Android 7.9": "\n- 新功能 A\n- 软件修复 B\n\n",
                "# Android 7.8": "\n- 只是一个部分\n",
            } as const;

            const translations = newTranslationSet(ctx.project);
            addTranslation(ctx.project, translations, {
                key: resourceKey("Android.md", "# Android 7.9"),
                source: "\n- New feature A\n- Bug fix B\n\n",
                target: simplified["# Android 7.9"],
                targetLocale: "zh-Hans-CN",
            });
            addTranslation(ctx.project, translations, {
                key: resourceKey("Android.md", "# Android 7.8"),
                source: "\n- Older feature C\n",
                target: simplified["# Android 7.8"],
                targetLocale: "zh-Hans-CN",
            });

            ctx.file.localize(translations, ["zh-Hans-CN", "zh-Hant-TW"]);

            const expectedTw =
                `# Android 7.9\n${getPseudoBody(ctx, "zh-Hant-TW", simplified["# Android 7.9"])}` +
                `# Android 7.8\n${getPseudoBody(ctx, "zh-Hant-TW", simplified["# Android 7.8"])}`;
            expect(fs.readFileSync(ctx.file.getLocalizedPath("zh-Hant-TW"), "utf-8")).toBe(expectedTw);
        });

        test("should prefer an explicit zh-Hant-TW translation over transliteration", () => {
            const ctx = createContext("single-section.md");
            ctx.file.extract();

            const translations = newTranslationSet(ctx.project);
            addTranslation(ctx.project, translations, {
                key: resourceKey("single-section.md", "# Android 8.0"),
                source: "\n- Only one section\n",
                target: "\n- 只是一个部分\n",
                targetLocale: "zh-Hans-CN",
            });
            addTranslation(ctx.project, translations, {
                key: resourceKey("single-section.md", "# Android 8.0"),
                source: "\n- Only one section\n",
                target: "\n- 明確的繁體覆寫\n",
                targetLocale: "zh-Hant-TW",
            });

            ctx.file.localize(translations, ["zh-Hans-CN", "zh-Hant-TW"]);

            expect(fs.readFileSync(ctx.file.getLocalizedPath("zh-Hant-TW"), "utf-8")).toBe(
                "# Android 8.0\n\n- 明確的繁體覆寫\n"
            );
        });

        test("should prefer an explicit translation over debug pseudo for zxx-XX", () => {
            const ctx = createContext("single-section.md");
            ctx.file.extract();

            const translations = newTranslationSet(ctx.project);
            addTranslation(ctx.project, translations, {
                key: resourceKey("single-section.md", "# Android 8.0"),
                source: "\n- Only one section\n",
                target: "\n- Explicit pseudo override\n",
                targetLocale: "zxx-XX",
            });

            ctx.file.localize(translations, ["zxx-XX"]);

            expect(fs.readFileSync(ctx.file.getLocalizedPath("zxx-XX"), "utf-8")).toBe(
                "# Android 8.0\n\n- Explicit pseudo override\n"
            );
        });
    });
});
