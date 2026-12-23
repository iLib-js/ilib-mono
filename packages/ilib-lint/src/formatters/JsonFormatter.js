/*
 * JsonFormatter.js - Formats result output as a JSON string
 *
 * Copyright © 2025-2026 JEDLSoft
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
import log4js from 'log4js';

import { Formatter, Result } from 'ilib-lint-common';

var logger = log4js.getLogger("ilib-lint.formatters.JsonFormatter");

/**
 * @class Represent an output formatter for JSON
 */
class JsonFormatter extends Formatter {
    /**
     * Construct an formatter instance.
     * @constructor
     */
    constructor(options) {
        super(options);
        this.name = "json-formatter";
        this.description = "Formats results as JSON for statistics and machine consumers.";
    }

    /**
     * Format the given result with the current formatter and return the
     * formatted string.
     *
     * @param {Result} result the result to format
     * @returns {String} the formatted result
     */
    format(result) {
        if (!result) return "";
        let obj = {
            pathName: result.pathName,
            rule: result.rule.getName(),
            severity: result.severity
        };

        // write as compressed JSON to save space;
        // the output is intended to be read by a machine, not a human
        return JSON.stringify(obj) + "\n";
    }

    /**
     * Format the whole result set as a JSON string.
     *
     * Each entry in `results` always includes pathName, rule, severity,
     * locale, fix, and fixApplied. When present on the Result, these
     * fields are also included: description, highlight, source, id, and
     * lineNumber. When the rule exposes a documentation URL via
     * getLink(), that is included as link. Target text for a finding
     * lives in highlight (with optional &lt;eN&gt; highlight tags); there is
     * no separate target key.
     *
     * @override
     */
    formatOutput(options = {}) {
        const { name, fileStats, resultStats, results, score, totalTime, errorOnly } = options;
        const obj = {};
        obj[name] = {
            stats: {
            },
            results: results.map((result) => {
                const obj = {
                    pathName: result.pathName,
                    rule: result.rule.getName(),
                    severity: result.severity,
                    locale: result.locale
                };
                if (result.fix) {
                    obj.fix = true;
                    obj.fixApplied = result.fix.applied;
                } else {
                    obj.fix = false;
                    obj.fixApplied = false;
                }
                if (typeof result.description === "string") {
                    obj.description = result.description;
                }
                if (typeof result.highlight === "string") {
                    obj.highlight = result.highlight;
                }
                if (typeof result.source === "string") {
                    obj.source = result.source;
                }
                if (typeof result.id === "string") {
                    obj.id = result.id;
                }
                if (typeof result.lineNumber === "number") {
                    obj.lineNumber = result.lineNumber;
                }
                if (typeof result.rule?.getLink === "function") {
                    const link = result.rule.getLink();
                    if (typeof link === "string" && link) {
                        obj.link = link;
                    }
                }

                return obj;
            })
        };

        if (resultStats) {
            obj[name].stats.total = resultStats.total;
            obj[name].stats.errors = resultStats.errors;
            obj[name].stats.warnings = resultStats.warnings;
            obj[name].stats.suggestions = resultStats.suggestions;
        }
        if (fileStats) {
            obj[name].stats.files = fileStats.files;
            obj[name].stats.lines = fileStats.lines;
            obj[name].stats.bytes = fileStats.bytes;
            obj[name].stats.modules = fileStats.modules;
            obj[name].stats.words = fileStats.words;
        }

        // write as compressed JSON to save space;
        // the output is intended to be read by a machine, not a human
        return JSON.stringify(obj) + "\n";
    }
}

export default JsonFormatter;
