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
     * The options parameter may include a "param" property that is either:
     * - a positive integer (or digit-only string) applying to every resource, or
     * - an object mapping XLIFF datatype → positive integer limit
     *
     * Example configs:
     * `{ "resource-max-length": 500 }`
     * `{ "resource-max-length": "500" }`
     * `{ "resource-max-length": { "x-android-whatsnew": 500, "x-android-appstore-name": 30 } }`
     *
     * If no param is provided (e.g. during rule registration), the rule is a
     * no-op until configured with a limit.
     *
     * @param {Object} [options] options for this rule
     * @param {number|string|Object.<string, number|string>} [options.param]
     *     maximum allowed target length, or a datatype → limit map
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
            this.limitsByDatatype = undefined;
            return;
        }

        if (ResourceMaxLength.isPlainObject(param)) {
            this.maxLength = undefined;
            this.limitsByDatatype = ResourceMaxLength.parseLimitMap(param);
            return;
        }

        const maxLength = ResourceMaxLength.parseLimit(param);
        if (typeof maxLength !== "number") {
            throw new Error(
                `Invalid resource-max-length configuration: expected a positive integer limit or a datatype→limit object, got ${JSON.stringify(param)}.`
            );
        }

        this.maxLength = maxLength;
        this.limitsByDatatype = undefined;
    }

    /**
     * @param {*} value
     * @returns {boolean} true for a plain object (not null, not an array)
     */
    static isPlainObject(value) {
        return typeof value === "object" && value !== null && !Array.isArray(value);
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
     * Parse a datatype → limit map. Every value must be a valid positive integer
     * limit (number or digit-only string). Unknown datatypes are simply omitted
     * from enforcement at match time.
     *
     * @param {Object.<string, *>} param
     * @returns {Object.<string, number>}
     */
    static parseLimitMap(param) {
        /** @type {Object.<string, number>} */
        const limits = {};
        for (const [datatype, rawLimit] of Object.entries(param)) {
            const limit = ResourceMaxLength.parseLimit(rawLimit);
            if (typeof limit !== "number") {
                throw new Error(
                    `Invalid resource-max-length configuration: expected a positive integer limit for datatype ${JSON.stringify(datatype)}, got ${JSON.stringify(rawLimit)}.`
                );
            }
            limits[datatype] = limit;
        }
        return limits;
    }

    /**
     * Resolve the effective max length for a resource.
     * @param {Resource} resource
     * @returns {number|undefined}
     */
    resolveMaxLength(resource) {
        if (this.limitsByDatatype) {
            const datatype = resource.getDataType();
            if (typeof datatype !== "string" || !(datatype in this.limitsByDatatype)) {
                return undefined;
            }
            return this.limitsByDatatype[datatype];
        }
        return this.maxLength;
    }

    /**
     * Check that the target string does not exceed the configured max length.
     * @override
     * @param {{source: (String|undefined), target: (String|undefined), file: String, resource: Resource, index?: number, category?: string}} params
     * @returns {Result|undefined} an error Result when the target is too long, otherwise undefined
     */
    matchString({ source, target, file, resource, index, category }) {
        const maxLength = this.resolveMaxLength(resource);
        if (typeof maxLength !== "number" || typeof target !== "string" || target.length <= maxLength) {
            return;
        }

        let highlight = `${target.substring(0, maxLength)}<e0>${target.substring(maxLength)}</e0>`;
        if (typeof index === "number") {
            highlight = `Target[${index}]: ${highlight}`;
        } else if (category) {
            highlight = `Target(${category}): ${highlight}`;
        }

        return new Result({
            severity: "error",
            id: resource.getKey(),
            source,
            description: `Target string is too long: length ${target.length} exceeds the configured limit of ${maxLength}.`,
            rule: this,
            locale: resource.getTargetLocale(),
            pathName: file,
            highlight,
            lineNumber: resource.getLocation()?.line
        });
    }
}

export default ResourceMaxLength;
