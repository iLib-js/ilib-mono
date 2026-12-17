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

import SectionedTextFileType from "../src/SectionedTextFileType";
import CustomProject from "loctool/lib/CustomProject.js";

// CustomProject extends Project at runtime; loctool types don't reflect this
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function createFileType(project: any): SectionedTextFileType {
    return new SectionedTextFileType(project, project.getAPI());
}

const projectWithDefaultMappings = new CustomProject(
    {
        sourceLocale: "en-US",
        id: "sectioned-text-test",
        plugins: [],
    },
    "./testfiles",
    {
        locales: ["fr-FR"],
    }
);

const projectWithCustomConfig = new CustomProject(
    {
        sourceLocale: "en-US",
        id: "sectioned-text-test",
        plugins: [],
    },
    "./testfiles",
    {
        locales: ["fr-FR"],
        sectionedText: {
            sectionHeaderRegex: "^# Android .+\\s*$",
            mappings: {
                "release-notes/*.md": {
                    template: "release-notes/[locale]/[filename]",
                    datatype: "x-android-whatsnew",
                },
                "store/*.md": {
                    template: "store/[locale]/[filename]",
                    sectionHeaderRegex: "^# .+\\s*$",
                    datatypes: {
                        "^# App Name": "x-android-appstore-name",
                        "^# Short Description": "x-android-appstore-short",
                        "^# Full Description": "x-android-appstore-full",
                    },
                },
            },
        },
    }
);

describe("SectionedTextFileType", () => {
    describe("constructor", () => {
        test("should create a SectionedTextFileType instance", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType).toBeTruthy();
        });
    });

    describe("getExtensions", () => {
        test("should return md and txt extensions", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            const extensions = fileType.getExtensions();
            expect(extensions).toContain(".md");
            expect(extensions).toContain(".txt");
        });
    });

    describe("name", () => {
        test("should return the file type name", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType.name()).toBe("Sectioned Text");
        });
    });

    describe("getDataType", () => {
        test("should return the plugin default datatype", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType.getDataType()).toBe("x-sectioned-text");
        });
    });

    describe("getDataTypes", () => {
        test("should include configured mapping datatypes", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.getDataTypes()).toEqual(
                expect.objectContaining({
                    "x-sectioned-text": "string",
                    "x-android-whatsnew": "string",
                    "x-android-appstore-name": "string",
                    "x-android-appstore-short": "string",
                    "x-android-appstore-full": "string",
                })
            );
        });
    });

    describe("getSectionHeaderRegex", () => {
        test("should use the default ATX heading regex when unconfigured", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType.getSectionHeaderRegex("notes/Android.md").source).toBe("^# .+$");
        });

        test("should use the plugin-level sectionHeaderRegex when the mapping has none", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.getSectionHeaderRegex("release-notes/Android.md").source).toBe(
                "^# Android .+\\s*$"
            );
        });

        test("should prefer a mapping-level sectionHeaderRegex", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.getSectionHeaderRegex("store/appstore.md").source).toBe("^# .+\\s*$");
        });
    });

    describe("getDatatypeForKey", () => {
        test("should use the mapping datatype when datatypes is absent", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.getDatatypeForKey("release-notes/Android.md", "# Android 7.3")).toBe(
                "x-android-whatsnew"
            );
        });

        test("should resolve datatype from the first matching datatypes regex", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(
                fileType.getDatatypeForKey(
                    "store/appstore.md",
                    "# App Name (translator note: MAX 30 CHARACTERS)"
                )
            ).toBe("x-android-appstore-name");
            expect(
                fileType.getDatatypeForKey(
                    "store/appstore.md",
                    "# Short Description (translator note: MAX 80 CHARACTERS)"
                )
            ).toBe("x-android-appstore-short");
            expect(
                fileType.getDatatypeForKey(
                    "store/appstore.md",
                    "# Full Description (translator note: MAX 4000 CHARACTERS)"
                )
            ).toBe("x-android-appstore-full");
        });

        test("should fall back to the plugin default when nothing matches", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.getDatatypeForKey("store/appstore.md", "# Other")).toBe("x-sectioned-text");
        });

        test("should fall back to the plugin default with default mappings", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType.getDatatypeForKey("notes/Android.txt", "# Android 7.3")).toBe(
                "x-sectioned-text"
            );
        });

        test("should throw a clear error when a datatypes key is not a valid regex", () => {
            const project = new CustomProject(
                {
                    sourceLocale: "en-US",
                    id: "sectioned-text-test",
                    plugins: [],
                },
                "./testfiles",
                {
                    locales: ["fr-FR"],
                    sectionedText: {
                        mappings: {
                            "**/*.txt": {
                                template: "[dir]/[locale]/[filename]",
                                datatypes: {
                                    "[unterminated": "x-bad",
                                },
                            },
                        },
                    },
                }
            );
            const fileType = createFileType(project);
            expect(() => fileType.getDatatypeForKey("notes.txt", "# Other")).toThrow(
                /Path mapping for pattern \*\*\/\*\.txt: datatypes key "\[unterminated" is not a valid regex/
            );
        });
    });

    describe("getMappingForPath", () => {
        test("should not claim md paths with the default txt-only mapping", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType.getMappingForPath("notes/Android.md")).toBeUndefined();
        });

        test("should return the default mapping for txt paths", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType.getMappingForPath("notes/Android.txt")).toEqual({
                template: "[dir]/[locale]/[filename]",
            });
        });

        test("should return the custom mapping for matching paths", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.getMappingForPath("release-notes/Android.md")).toEqual({
                template: "release-notes/[locale]/[filename]",
                datatype: "x-android-whatsnew",
            });
        });

        test("should return undefined for paths that do not match any mapping", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.getMappingForPath("other/Android.md")).toBeUndefined();
        });

        test("should return undefined for txt paths when custom mappings only cover md", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.getMappingForPath("release-notes/Android.txt")).toBeUndefined();
        });
    });

    describe("handles", () => {
        test("should not handle markdown paths with default txt-only mappings", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType.handles("notes/Android.md")).toBe(false);
        });

        test("should handle txt paths with default mappings", () => {
            const fileType = createFileType(projectWithDefaultMappings);
            expect(fileType.handles("notes/Android.txt")).toBe(true);
        });

        test("should handle paths matching custom mappings", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.handles("release-notes/Android.md")).toBe(true);
        });

        test("should not handle paths outside custom mappings", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.handles("other/Android.md")).toBe(false);
        });

        test("should not handle txt paths when custom mappings only cover md", () => {
            const fileType = createFileType(projectWithCustomConfig);
            expect(fileType.handles("release-notes/Android.txt")).toBe(false);
        });
    });
});
