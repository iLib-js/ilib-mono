/*
 * plurals.test.js - test the plural rule evaluation of IString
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

import IString from '../src/index.js';
import { getPlatform } from 'ilib-env';
import { LocaleData } from 'ilib-localedata';
import { create_range_list } from '../scripts/rangeList.js';

const fn = IString._fncs;

// Rules as scripts/generate.js writes them to locale/<lang>/plurals.json,
// evaluated directly here. Breton and Akan are not in locales.json, so they
// are not assembled for the browser tests. The shipped gd file is checked
// against pluralsGd in "formatChoice with locale data" below.

// Scottish Gaelic: two-value sets (n = 1,11 and n = 2,12) are written as
// one-value ranges so they are not read as the ranges 1..11 and 2..12
const pluralsGd = {
    "few": {"eq": ["n", [[3, 10], [13, 19]]]},
    "one": {"eq": ["n", [[1, 1], [11, 11]]]},
    "two": {"eq": ["n", [[2, 2], [12, 12]]]}
};

// Breton: three-value sets ([11,71,91]) and a mixed list ([[3,4],9])
const pluralsBr = {
    "few": {"and": [
        {"eq": [{"mod": ["n", 10]}, [[3, 4], 9]]},
        {"neq": [{"mod": ["n", 100]}, [[10, 19], [70, 79], [90, 99]]]}
    ]},
    "many": {"and": [{"neq": ["n", 0]}, {"eq": [{"mod": ["n", 1000000]}, 0]}]},
    "one": {"and": [{"eq": [{"mod": ["n", 10]}, 1]}, {"neq": [{"mod": ["n", 100]}, [11, 71, 91]]}]},
    "two": {"and": [{"eq": [{"mod": ["n", 10]}, 2]}, {"neq": [{"mod": ["n", 100]}, [12, 72, 92]]}]}
};

// Akan: n = 0..1
const pluralsAk = {
    "one": {"eq": ["n", [0, 1]]}
};

function categorize(rules, n) {
    const ops = fn.calculateNumberDigits(n);
    for (const category of ["zero", "one", "two", "few", "many"]) {
        if (rules[category] && fn.getValue(rules[category], ops)) {
            return category;
        }
    }
    return "other";
}

describe("Plural rules", () => {
    describe("calculateNumberDigits", () => {
        test("should compute the operands of an integer", () => {
            expect(fn.calculateNumberDigits(1)).toEqual({c: 0, e: 0, n: 1, i: 1, v: 0, w: 0, f: 0, t: 0});
        });

        test("should compute the operands of a decimal", () => {
            const ops = fn.calculateNumberDigits(1.23);
            expect(ops.n).toBe(1.23);
            expect(ops.i).toBe(1);
            expect(ops.v).toBe(2);
            expect(ops.w).toBe(2);
            expect(ops.f).toBe(23);
            expect(ops.t).toBe(23);
        });

        test("should use the absolute value of a negative number", () => {
            const ops = fn.calculateNumberDigits(-1.5);
            expect(ops.n).toBe(1.5);
            expect(ops.i).toBe(1);
            expect(ops.v).toBe(1);
            expect(ops.f).toBe(5);
            expect(fn.calculateNumberDigits(-1).i).toBe(1);
        });

        test("should set the compact exponent operands c and e to 0", () => {
            // c/e are the CLDR compact decimal exponent (1.2c6 for "1.2M"),
            // not the exponent of the number's magnitude
            for (const n of [0.5, 1e-7, 1500000, 1e21]) {
                const ops = fn.calculateNumberDigits(n);
                expect(ops.c).toBe(0);
                expect(ops.e).toBe(0);
            }
        });

        test("should keep large integers in exponential notation intact", () => {
            const ops = fn.calculateNumberDigits(1.5e21);
            expect(ops.n).toBe(1.5e21);
            expect(ops.i).toBe(1.5e21);
            expect(ops.v).toBe(0);
            expect(ops.f).toBe(0);
        });

        test("should expand small decimals in exponential notation", () => {
            let ops = fn.calculateNumberDigits(1e-7);
            expect(ops.i).toBe(0);
            expect(ops.v).toBe(7);
            expect(ops.f).toBe(1);

            ops = fn.calculateNumberDigits(1e-21);
            expect(ops.i).toBe(0);
            expect(ops.v).toBe(21);
            expect(ops.f).toBe(1);

            ops = fn.calculateNumberDigits(1.5e-9);
            expect(ops.i).toBe(0);
            expect(ops.v).toBe(10);
            expect(ops.f).toBe(15);
        });
    });

    describe("matchRangeContinuous", () => {
        test("should treat a flat two-number list as a range", () => {
            expect(fn.matchRangeContinuous(2, [2, 4])).toBe(true);
            expect(fn.matchRangeContinuous(3, [2, 4])).toBe(true);
            expect(fn.matchRangeContinuous(5, [2, 4])).toBe(false);
        });

        test("should treat a two-value set written as one-value ranges as a set", () => {
            expect(fn.matchRangeContinuous(2, [[2, 2], [12, 12]])).toBe(true);
            expect(fn.matchRangeContinuous(12, [[2, 2], [12, 12]])).toBe(true);
            expect(fn.matchRangeContinuous(5, [[2, 2], [12, 12]])).toBe(false);
        });

        test("should treat a list of three or more numbers as a set", () => {
            expect(fn.matchRangeContinuous(71, [11, 71, 91])).toBe(true);
            expect(fn.matchRangeContinuous(40, [11, 71, 91])).toBe(false);
        });

        test("should match nested ranges and mixed lists", () => {
            expect(fn.matchRangeContinuous(15, [[3, 10], [13, 19]])).toBe(true);
            expect(fn.matchRangeContinuous(11, [[3, 10], [13, 19]])).toBe(false);
            expect(fn.matchRangeContinuous(4, [[3, 4], 9])).toBe(true);
            expect(fn.matchRangeContinuous(9, [[3, 4], 9])).toBe(true);
            expect(fn.matchRangeContinuous(5, [[3, 4], 9])).toBe(false);
        });

        test("should not match a decimal against an integer range", () => {
            expect(fn.matchRangeContinuous(0.5, [0, 1])).toBe(false);
            expect(fn.matchRangeContinuous(3.5, [[3, 10]])).toBe(false);
            expect(fn.matchRangeContinuous(3.5, [[3, 4], 9])).toBe(false);
        });

        test("should match a decimal for the continuous within operator", () => {
            expect(fn.within(["n", [0, 2]], fn.calculateNumberDigits(0.5))).toBe(true);
            expect(fn.within(["n", [0, 2]], fn.calculateNumberDigits(2.5))).toBe(false);
        });
    });

    describe("inrange, eq and neq", () => {
        test("should treat a whole nested or mixed list as the range list", () => {
            expect(fn.inrange([[3, 10], [13, 19]], 15)).toBe(true);
            expect(fn.inrange([[3, 4], 9], 9)).toBe(true);
            expect(fn.inrange([[3, 4], 9], 5)).toBe(false);
        });

        test("should test a range against the named operand, not n", () => {
            // French "i = 0,1": 1.5 has i = 1
            expect(fn.eq(["i", [[0, 0], [1, 1]]], fn.calculateNumberDigits(1.5))).toBe(true);
            expect(fn.eq(["i", [[0, 0], [1, 1]]], fn.calculateNumberDigits(0.5))).toBe(true);
            expect(fn.eq(["i", [[0, 0], [1, 1]]], fn.calculateNumberDigits(2.5))).toBe(false);
        });

        test("should not match a decimal against an integer range in eq", () => {
            expect(fn.eq(["n", [0, 1]], fn.calculateNumberDigits(0.5))).toBe(false);
            expect(fn.eq([{"mod": ["n", 100]}, [3, 10]], fn.calculateNumberDigits(3.5))).toBe(false);
            expect(fn.eq([{"mod": ["n", 100]}, [3, 10]], fn.calculateNumberDigits(103))).toBe(true);
        });

        test("should compare the left operand in neq ranges", () => {
            expect(fn.neq(["n", [2, 4]], fn.calculateNumberDigits(3))).toBe(false);
            expect(fn.neq(["n", [2, 4]], fn.calculateNumberDigits(5))).toBe(true);
            // a decimal is not in the integer range 2..4
            expect(fn.neq(["n", [2, 4]], fn.calculateNumberDigits(2.5))).toBe(true);
        });

        test("should keep eq and neq opposite for a string operand and plain n", () => {
            expect(fn.eq(["i", 1], 5)).toBe(false);
            expect(fn.neq(["i", 1], 5)).toBe(true);
        });

        test("should match a nested range in neq with a string operand", () => {
            // e != 0..5 written with a nested range
            expect(fn.neq(["n", [[0, 5]]], fn.calculateNumberDigits(3))).toBe(false);
            expect(fn.neq(["n", [[0, 5]]], fn.calculateNumberDigits(7))).toBe(true);
            // a decimal is never in an integer range, so it is always "not in"
            expect(fn.neq(["n", [[0, 5]]], fn.calculateNumberDigits(2.5))).toBe(true);
        });

        test("should match a mixed list in neq with a string operand", () => {
            expect(fn.neq(["n", [[3, 4], 9]], fn.calculateNumberDigits(4))).toBe(false);
            expect(fn.neq(["n", [[3, 4], 9]], fn.calculateNumberDigits(9))).toBe(false);
            expect(fn.neq(["n", [[3, 4], 9]], fn.calculateNumberDigits(5))).toBe(true);
        });

        test("should match a set in neq with a string operand", () => {
            expect(fn.neq(["n", [11, 71, 91]], fn.calculateNumberDigits(71))).toBe(false);
            expect(fn.neq(["n", [11, 71, 91]], fn.calculateNumberDigits(12))).toBe(true);
        });

        test("should match one-value ranges in neq with a string operand", () => {
            // two-value set written as one-value ranges, e.g. n != 2,12
            expect(fn.neq(["n", [[2, 2], [12, 12]]], fn.calculateNumberDigits(2))).toBe(false);
            expect(fn.neq(["n", [[2, 2], [12, 12]]], fn.calculateNumberDigits(12))).toBe(false);
            expect(fn.neq(["n", [[2, 2], [12, 12]]], fn.calculateNumberDigits(5))).toBe(true);
        });

        const neqRules = [
            ["n", 3],
            ["n", [2, 4]],
            ["n", [[2, 4]]],
            ["n", [[3, 4], 9]],
            ["n", [11, 71, 91]],
            ["n", [[2, 2], [12, 12]]],
            [{"mod": ["n", 10]}, [2, 4]],
            [{"mod": ["n", 100]}, [[11, 19]]]
        ];
        const neqValues = [0, 2, 3, 4, 5, 9, 12, 14, 71, 2.5];
        const neqTable = [];
        for (const rule of neqRules) {
            for (const value of neqValues) {
                neqTable.push([JSON.stringify(rule), value, rule]);
            }
        }

        test.each(neqTable)("should keep eq and neq opposite for %s with %d", (name, value, rule) => {
            const ops = fn.calculateNumberDigits(value);
            expect(fn.neq(rule, ops)).toBe(!fn.eq(rule, ops));
        });
    });

    describe("Rule evaluation", () => {
        test.each([
            [1, "one"], [11, "one"],
            [2, "two"], [12, "two"],
            // interior values were "one" when "1,11" was misread as 1..11
            [3, "few"], [4, "few"], [5, "few"], [10, "few"], [13, "few"], [19, "few"],
            [0, "other"], [20, "other"], [1.5, "other"], [3.5, "other"]
        ])("should categorize %d as %s for Scottish Gaelic", (n, expected) => {
            expect(categorize(pluralsGd, n)).toBe(expected);
        });

        test.each([
            // n % 100 not in 11,71,91 must not be read as the range 11..71
            [1, "one"], [21, "one"], [81, "one"],
            [11, "other"], [71, "other"], [91, "other"],
            // n % 10 in 3..4,9 is the mixed list [[3,4],9]
            [3, "few"], [4, "few"], [9, "few"], [5, "other"],
            [2, "two"], [1000000, "many"]
        ])("should categorize %d as %s for Breton", (n, expected) => {
            expect(categorize(pluralsBr, n)).toBe(expected);
        });

        test.each([
            [0, "one"], [1, "one"],
            // CLDR ranges are integer-only, so 0.5 is not in 0..1
            [0.5, "other"], [2, "other"]
        ])("should categorize %d as %s for Akan", (n, expected) => {
            expect(categorize(pluralsAk, n)).toBe(expected);
        });
    });

    describe("formatChoice with locale data", () => {
        const choice = "zero#zero|one#one|two#two|few#few|many#many|#other";
        const cases = {
            "fr-FR": [
                [0, "one"], [0.5, "one"], [1, "one"], [1.5, "one"], [2, "other"], [2.5, "other"],
                [1000000, "many"], [1500000, "other"], [-1, "one"]
            ],
            "es-ES": [
                [1, "one"], [0.5, "other"], [2, "other"], [1000000, "many"],
                [1500000, "other"], [1e-7, "other"], [-1, "one"]
            ],
            "ar-EG": [
                [0, "zero"], [1, "one"], [2, "two"], [3, "few"], [103, "few"], [11, "many"],
                [3.5, "other"], [11.5, "other"], [123.45, "other"], [-2, "two"]
            ],
            "lt-LT": [
                [1, "one"], [2, "few"], [12, "other"], [2.5, "many"], [3.5, "many"]
            ],
            "ru-RU": [
                [1, "one"], [21, "one"], [2, "few"], [22, "few"], [5, "many"], [11, "many"],
                [1.5, "other"], [-1, "one"], [-2, "few"]
            ],
            "en-US": [
                [1, "one"], [-1, "one"], [2, "other"], [1.5, "other"]
            ],
            "gd-GB": [
                [1, "one"], [11, "one"], [2, "two"], [12, "two"],
                [3, "few"], [10, "few"], [13, "few"], [19, "few"],
                [0, "other"], [20, "other"]
            ]
        };
        const table = [];
        for (const locale in cases) {
            for (const [n, expected] of cases[locale]) {
                table.push([locale, n, expected]);
            }
        }

        beforeAll(async () => {
            if (getPlatform() === "browser") {
                // does not support sync, so we have to ensure the locale
                // data is loaded before we can do all these sync tests
                for (const locale in cases) {
                    await LocaleData.ensureLocale(locale);
                }
            }
        });

        test.each(table)("should categorize for %s: %d is %s", (locale, n, expected) => {
            const str = new IString(choice, { locale });
            expect(str.formatChoice(n)).toBe(expected);
        });

        test("should ship the gd plural rules with two-value sets as one-value ranges", () => {
            // gd is the only locale whose two-value-set rewrite changes
            // matching, so check the shipped file, not only the inlined copy
            const str = new IString(choice, { locale: "gd-GB" });
            expect(str.plurals).toEqual(pluralsGd);
        });

        test("should compare numeric limits against the signed number", () => {
            // the plural operands use the absolute value, but "<0" must still
            // see that -1 is negative
            const str = new IString("<0#negative|0#zero|#positive");
            expect(str.formatChoice(-1)).toBe("negative");
            expect(str.formatChoice(0)).toBe("zero");
            expect(str.formatChoice(1)).toBe("positive");
            expect(new IString("<=-2#minus|#other").formatChoice(-2)).toBe("minus");
        });

        test("should not match negative numbers against positive numeric limits", () => {
            // exact values, ranges and ">" limits must also see the sign,
            // with or without a locale
            expect(new IString("<0#negative|0#zero|#positive", { locale: "en-US" }).formatChoice(-1)).toBe("negative");
            expect(new IString("0#zero|1#one|#many").formatChoice(-1)).toBe("many");
            expect(new IString("1-5#small|#other").formatChoice(-3)).toBe("other");
            expect(new IString("<=-2#minus|#other").formatChoice(2)).toBe("other");
            const greater = new IString(">-2#greater|#other");
            expect(greater.formatChoice(-3)).toBe("other");
            expect(greater.formatChoice(-1)).toBe("greater");
        });
    });

    describe("create_range_list (plurals data generator)", () => {
        test.each([
            // a two-value set must not be written as the range [1,11]
            ["1,11", [[1, 1], [11, 11]]],
            ["0..1", [0, 1]],
            ["3..4,9", [[3, 4], 9]],
            ["11,71,91", [11, 71, 91]],
            ["5", 5],
            [" 3..10, 13..19 ", [[3, 10], [13, 19]]]
        ])("should convert %j", (ranges, expected) => {
            expect(create_range_list(ranges)).toEqual(expected);
        });
    });
});
