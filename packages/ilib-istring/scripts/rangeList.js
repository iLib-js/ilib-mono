/*
 * rangeList.js - convert CLDR plural rule range lists to the JSON
 * encoding used in plurals.json
 *
 * Copyright © 2015-2017, 2020-2023, 2026 JEDLSoft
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

/**
 * Convert one CLDR range such as "3..4" or "9" to its JSON form.
 *
 * @param {string} range_string the range text
 * @returns {number|Array<number>} a number, or [start, end] for a range
 */
export function create_range(range_string) {
    let range_item_list;

    range_item_list = range_string.split('..');

    if (1 === range_item_list.length) {
        return parseInt(range_item_list[0].trim());
    } else {
        return [parseInt(range_item_list[0].trim()),
                parseInt(range_item_list[1].trim())];
    }
}

// Encoding contract for range lists (shared with iLib's genplurals and with
// IString._fncs.matchRangeContinuous):
//   - a flat list of exactly two numbers [a,b] always means the range a..b
//   - a two-value set "a,b" is written as one-value ranges [[a,a],[b,b]]
//   - sets with 3+ values (e.g. [11,71,91]) and mixed lists
//     (e.g. [[3,4],9]) are not ambiguous and are written as is
// Without this, Scottish Gaelic "n = 1,11" would become [1,11] and be misread
// as the range 1..11.
/**
 * Convert a CLDR range list such as "3..4,9" to its JSON form.
 *
 * @param {string} ranges_string the comma-separated range list text
 * @returns {number|Array} the JSON form of the range list
 */
export function create_range_list(ranges_string) {
    let range_string_list;
    let range_list;

    range_string_list = ranges_string.split(',');
    range_list = range_string_list.map(range_string => create_range(range_string.trim()));
    if (1 === range_list.length)
        return range_list[0];
    // Only a two-number list collides with the "exactly two top-level
    // numbers is a range" rule; 3+ value sets are already unambiguous.
    if (2 === range_list.length &&
            typeof(range_list[0]) === 'number' &&
            typeof(range_list[1]) === 'number') {
        return range_list.map(value => [value, value]);
    }
    return range_list;
}
