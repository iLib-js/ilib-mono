/*
 * ResourceMaxLength.test.js
 *
 * Copyright © 2026 JEDLSoft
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

import { IntermediateRepresentation, Result, SourceFile } from "ilib-lint-common";
import { ResourceArray, ResourcePlural, ResourceString } from "ilib-tools-common";

import ResourceMaxLength from "../../src/rules/ResourceMaxLength.js";
import RuleManager from "../../src/RuleManager.js";
import BuiltinPlugin from "../../src/plugins/BuiltinPlugin.js";

describe("ResourceMaxLength", () => {
    test("creates ResourceMaxLength rule instance", () => {
        const rule = new ResourceMaxLength({});

        expect(rule).toBeInstanceOf(ResourceMaxLength);
        expect(rule.getName()).toEqual("resource-max-length");
        expect(rule.getDescription()).toContain("character length");
        expect(rule.maxLength).toBeUndefined();
    });

    test("is registered in the BuiltinPlugin / RuleManager", () => {
        const ruleManager = new RuleManager();
        const builtinPlugin = new BuiltinPlugin();
        ruleManager.add(builtinPlugin.getRules());

        const rule = ruleManager.get("resource-max-length", 10);

        expect(rule).toBeInstanceOf(ResourceMaxLength);
        expect(rule.maxLength).toBe(10);
    });

    test("accepts a positive integer limit", () => {
        const rule = new ResourceMaxLength({ param: 500 });

        expect(rule.maxLength).toBe(500);
    });

    test.each([
        { name: "plain digits", param: "500" },
        { name: "trimmed whitespace", param: " 500 " },
    ])("accepts a numeric string limit ($name)", ({ param }) => {
        const rule = new ResourceMaxLength({ param });

        expect(rule.maxLength).toBe(500);
    });

    test("enforces the limit when configured with a numeric string", () => {
        const rule = new ResourceMaxLength({ param: "11" });
        const resource = createTestResourceString({
            source: "Hello world",
            target: "this is the target string."
        });

        const result = matchResource(rule, resource);

        expect(result).toBeInstanceOf(Result);
        expect(result.description).toEqual(
            "Target string is too long: length 26 exceeds the configured limit of 11."
        );
        expect(result.highlight).toEqual("this is the<e0> target string.</e0>");
    });

    test.each([
        { name: "true", param: true },
        { name: "false", param: false },
        { name: "zero", param: 0 },
        { name: "negative", param: -1 },
        { name: "float", param: 1.5 },
        { name: "NaN", param: NaN },
        { name: "Infinity", param: Infinity },
        { name: "zero string", param: "0" },
        { name: "negative string", param: "-1" },
        { name: "float string", param: "1.5" },
        { name: "non-numeric string", param: "string" },
        { name: "empty array", param: [] },
        { name: "array with number", param: [500] },
        { name: "null", param: null },
        { name: "function", param: () => {} },
    ])("throws for invalid config param ($name)", ({ param }) => {
        expect(() => {
            new ResourceMaxLength({ param });
        }).toThrow(/Invalid resource-max-length configuration/);
    });

    test("accepts a datatype → limit map", () => {
        const rule = new ResourceMaxLength({
            param: {
                "x-android-whatsnew": 500,
                "x-android-appstore-name": "30",
                "x-android-appstore-short": 80,
            }
        });

        expect(rule.maxLength).toBeUndefined();
        expect(rule.limitsByDatatype).toEqual({
            "x-android-whatsnew": 500,
            "x-android-appstore-name": 30,
            "x-android-appstore-short": 80,
        });
    });

    test("accepts an empty datatype → limit map", () => {
        const rule = new ResourceMaxLength({ param: {} });

        expect(rule.maxLength).toBeUndefined();
        expect(rule.limitsByDatatype).toEqual({});
    });

    test.each([
        { name: "zero", value: 0 },
        { name: "negative", value: -1 },
        { name: "float", value: 1.5 },
        { name: "non-numeric string", value: "abc" },
        { name: "null", value: null },
        { name: "nested object", value: { nested: 10 } },
    ])("throws for invalid map entry ($name)", ({ value }) => {
        expect(() => {
            new ResourceMaxLength({
                param: {
                    "x-android-whatsnew": 500,
                    "x-android-appstore-name": value,
                }
            });
        }).toThrow(/Invalid resource-max-length configuration/);
    });

    test("applies the mapped limit for the resource datatype", () => {
        const rule = new ResourceMaxLength({
            param: {
                "x-android-whatsnew": 500,
                "x-android-appstore-name": 11,
            }
        });
        const resource = createTestResourceString({
            source: "Hello world",
            target: "this is the target string.",
            datatype: "x-android-appstore-name",
        });

        const result = matchResource(rule, resource);

        expect(result).toBeInstanceOf(Result);
        expect(result.description).toEqual(
            "Target string is too long: length 26 exceeds the configured limit of 11."
        );
        expect(result.highlight).toEqual("this is the<e0> target string.</e0>");
    });

    test("returns undefined for a datatype that is not in the map", () => {
        const rule = new ResourceMaxLength({
            param: {
                "x-android-whatsnew": 5,
            }
        });
        const resource = createTestResourceString({
            source: "Hello",
            target: "this target is intentionally very long",
            datatype: "x-android-appstore-full",
        });

        const result = matchResource(rule, resource);

        expect(result).toBeUndefined();
    });

    test("returns undefined when the resource has no datatype and a map is configured", () => {
        const rule = new ResourceMaxLength({
            param: {
                "x-android-whatsnew": 5,
            }
        });
        // ResourceString defaults missing datatype to "plaintext", which is not in the map.
        const resource = createTestResourceString({
            source: "Hello",
            target: "this target is intentionally very long",
        });

        expect(resource.getDataType()).toEqual("plaintext");

        const result = matchResource(rule, resource);

        expect(result).toBeUndefined();
    });

    test("uses different limits for different datatypes in one ruleset", () => {
        const rule = new ResourceMaxLength({
            param: {
                "x-android-whatsnew": 500,
                "x-android-appstore-name": 11,
            }
        });

        const underWhatsNew = matchResource(rule, createTestResourceString({
            source: "Hello world",
            target: "this is the target string.",
            datatype: "x-android-whatsnew",
        }));
        const overAppName = matchResource(rule, createTestResourceString({
            source: "Hello world",
            target: "this is the target string.",
            datatype: "x-android-appstore-name",
        }));

        expect(underWhatsNew).toBeUndefined();
        expect(overAppName).toBeInstanceOf(Result);
        expect(overAppName.highlight).toEqual("this is the<e0> target string.</e0>");
    });

    test("returns undefined when no limit is configured", () => {
        const rule = new ResourceMaxLength({});
        const resource = createTestResourceString({
            source: "short",
            target: "this target is intentionally very long"
        });

        const result = matchResource(rule, resource);

        expect(result).toBeUndefined();
    });

    test("returns undefined when target is under the limit", () => {
        const rule = new ResourceMaxLength({ param: 20 });
        const resource = createTestResourceString({
            source: "Hello",
            target: "Hola"
        });

        const result = matchResource(rule, resource);

        expect(result).toBeUndefined();
    });

    test("returns undefined when target is exactly at the limit", () => {
        const rule = new ResourceMaxLength({ param: 11 });
        const resource = createTestResourceString({
            source: "Hello world",
            target: "Hello world"
        });

        expect(resource.getTarget().length).toBe(11);

        const result = matchResource(rule, resource);

        expect(result).toBeUndefined();
    });

    test("returns an error when target exceeds the limit and highlights the over-limit portion", () => {
        const rule = new ResourceMaxLength({ param: 11 });
        const resource = createTestResourceString({
            source: "Hello world",
            target: "this is the target string."
        });

        const result = matchResource(rule, resource);

        expect(result).toBeInstanceOf(Result);
        expect(result.severity).toEqual("error");
        expect(result.rule).toBeInstanceOf(ResourceMaxLength);
        expect(result.id).toEqual("max.length.test.string.id");
        expect(result.description).toEqual(
            "Target string is too long: length 26 exceeds the configured limit of 11."
        );
        expect(result.highlight).toEqual("this is the<e0> target string.</e0>");
        expect(result.pathName).toEqual("tests/for/max_length.xliff");
        expect(result.locale).toEqual("de-DE");
        expect(result.source).toEqual("Hello world");
    });

    test.each([
        { target: "" },
        { target: undefined },
        { target: null },
    ])("returns undefined if target is empty ($target)", ({ target }) => {
        const rule = new ResourceMaxLength({ param: 5 });
        const resource = createTestResourceString({ source: "Hello", target });

        const result = matchResource(rule, resource);

        expect(result).toBeUndefined();
    });

    test("returns undefined for array resources when all items are under the limit", () => {
        const rule = new ResourceMaxLength({ param: 5 });
        const resource = new ResourceArray({
            key: "max.length.test.array.id",
            source: ["ok", "ok", "Hello", "ok"],
            target: ["ok", "ok", "hallo", "ok"],
            sourceLocale: "en-US",
            targetLocale: "de-DE",
            pathName: "tests/for/max_length.xliff"
        });

        const result = matchIr(rule, resource);

        expect(result).toBeUndefined();
    });

    test("returns an error for array resources when an item exceeds the limit", () => {
        const rule = new ResourceMaxLength({ param: 5 });
        const resource = new ResourceArray({
            key: "max.length.test.array.id",
            source: ["ok", "ok", "Hello", "ok"],
            target: ["ok", "ok", "too long", "ok"],
            sourceLocale: "en-US",
            targetLocale: "de-DE",
            pathName: "tests/for/max_length.xliff"
        });

        const result = matchIr(rule, resource);

        expect(result).toBeInstanceOf(Result);
        expect(result.highlight).toEqual("Target[2]: too l<e0>ong</e0>");
    });

    test("returns undefined for plural resources when all categories are under the limit", () => {
        const rule = new ResourceMaxLength({ param: 5 });
        const resource = new ResourcePlural({
            key: "max.length.test.plural.id",
            source: {
                one: "Hello",
                other: "Hello"
            },
            target: {
                one: "ok",
                other: "hallo"
            },
            sourceLocale: "en-US",
            targetLocale: "de-DE",
            pathName: "tests/for/max_length.xliff"
        });

        const result = matchIr(rule, resource);

        expect(result).toBeUndefined();
    });

    test("returns an error for plural resources when a category exceeds the limit", () => {
        const rule = new ResourceMaxLength({ param: 5 });
        const resource = new ResourcePlural({
            key: "max.length.test.plural.id",
            source: {
                one: "Hello",
                other: "Hello"
            },
            target: {
                one: "ok",
                other: "too long"
            },
            sourceLocale: "en-US",
            targetLocale: "de-DE",
            pathName: "tests/for/max_length.xliff"
        });

        const result = matchIr(rule, resource);

        expect(result).toBeInstanceOf(Result);
        expect(result.highlight).toEqual("Target(other): too l<e0>ong</e0>");
    });
});

/**
 * @private
 * @param {ResourceMaxLength} rule
 * @param {ResourceString} resource
 * @returns {Result|undefined}
 */
function matchResource(rule, resource) {
    return rule.matchString({
        source: resource.getSource(),
        target: resource.getTarget(),
        file: resource.pathName,
        resource
    });
}

/**
 * @private
 * @param {ResourceMaxLength} rule
 * @param {import("ilib-tools-common").Resource} resource
 * @returns {Result|Result[]|undefined}
 */
function matchIr(rule, resource) {
    const ir = new IntermediateRepresentation({
        type: "resource",
        ir: [resource],
        sourceFile: new SourceFile(resource.pathName)
    });
    return rule.match({
        ir,
        file: resource.pathName
    });
}

/**
 * @private
 * @param {{source: string, target: (string|undefined|null), datatype?: string}} params
 * @returns {ResourceString}
 */
function createTestResourceString({ source, target, datatype }) {
    return new ResourceString({
        source,
        target,
        key: "max.length.test.string.id",
        sourceLocale: "en-US",
        targetLocale: "de-DE",
        pathName: "tests/for/max_length.xliff",
        datatype
    });
}
