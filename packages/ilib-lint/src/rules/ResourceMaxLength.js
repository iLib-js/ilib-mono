/*
 * ResourceMaxLength.js - Rule to check that target strings do not exceed
 * a configurable character length limit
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

import ResourceRule from './ResourceRule.js';
import { Result } from 'ilib-lint-common';

/** @ignore @typedef {import('ilib-tools-common').Resource} Resource */

/**
 * @classdesc Ensure that target strings do not exceed a configured character limit.
 * @class
 */
class ResourceMaxLength extends ResourceRule {
    /**
     * Create a ResourceMaxLength rule instance.
     *
     * The options parameter may include a "param" property that is a positive
     * integer (or a string of a positive integer) specifying the maximum
     * allowed character length of the target.
     * Example config: `{ "resource-max-length": 500 }` or
     * `{ "resource-max-length": "500" }`
     *
     * If no param is provided (e.g. during rule registration), the rule is a
     * no-op until configured with a positive integer limit.
     *
     * @param {Object} [options] options for this rule
     * @param {number|string} [options.param] maximum allowed target length
     * @constructor
     */
    constructor(options) {
        super(options);
        this.name = "resource-max-length";
        this.description = "Ensure that target strings do not exceed a configured character length limit";
        this.link = "https://github.com/iLib-js/ilib-mono/blob/main/packages/ilib-lint/docs/resource-max-length.md";

        // An undefined param means the rule is not configured yet (e.g. during
        // registration), so it does not enforce anything.
        const param = this.getParam();
        if (typeof param === "undefined") {
            this.maxLength = undefined;
            return;
        }

        const maxLength = ResourceMaxLength.parseLimit(param);
        if (typeof maxLength !== "number") {
            throw new Error(
                `Invalid resource-max-length configuration: expected a positive integer limit, got ${JSON.stringify(param)}.`
            );
        }

        this.maxLength = maxLength;
    }

    /**
     * Parse a configured max-length param into a positive integer.
     * Accepts numbers and digit-only strings (after trim), e.g. 500 or "500".
     * @param {*} param
     * @returns {number|undefined} the limit, or undefined if invalid
     */
    static parseLimit(param) {
        if (typeof param === "number") {
            return Number.isInteger(param) && param > 0 ? param : undefined;
        }
        if (typeof param === "string") {
            const trimmed = param.trim();
            if (/^\d+$/.test(trimmed)) {
                const value = Number(trimmed);
                return value > 0 ? value : undefined;
            }
        }
        return undefined;
    }

    /**
     * Check that the target string does not exceed the configured max length.
     * @override
     * @param {{source: (String|undefined), target: (String|undefined), file: String, resource: Resource, index?: number, category?: string}} params
     * @returns {Result|undefined} an error Result when the target is too long, otherwise undefined
     */
    matchString({ source, target, file, resource, index, category }) {
        if (typeof this.maxLength !== "number" || typeof target !== "string" || target.length <= this.maxLength) {
            return;
        }

        let highlight = `${target.substring(0, this.maxLength)}<e0>${target.substring(this.maxLength)}</e0>`;
        if (typeof index === "number") {
            highlight = `Target[${index}]: ${highlight}`;
        } else if (category) {
            highlight = `Target(${category}): ${highlight}`;
        }

        return new Result({
            severity: "error",
            id: resource.getKey(),
            source,
            description: `Target string is too long: length ${target.length} exceeds the configured limit of ${this.maxLength}.`,
            rule: this,
            locale: resource.getTargetLocale(),
            pathName: file,
            highlight,
            lineNumber: resource.getLocation()?.line
        });
    }
}

export default ResourceMaxLength;
