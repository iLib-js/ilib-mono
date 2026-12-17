export default Location;
/**
 * Location coordinates of a resource in a source file.
 */
export type LocationInfo = {
    /**
     * offset of the first character relative to the start of the file
     */
    offset?: number;
    /**
     * line number (first line is 0)
     */
    line?: number;
    /**
     * character number within the line (first character is 0)
     */
    char?: number;
};
/**
 * Location coordinates of a resource in a source file.
 *
 * @typedef {Object} LocationInfo
 * @property {number} [offset] offset of the first character relative to the start of the file
 * @property {number} [line] line number (first line is 0)
 * @property {number} [char] character number within the line (first character is 0)
 */
/**
 * @class Represents the location of a resource in a file
 */
declare class Location {
    /**
     * Construct a new Location instance. A location should have either an offset from
     * the beginning of the file, or a line & character number. The first line of the
     * file is considered line 0, and the first character in a line is character 0.
     *
     * @constructor
     * @param {LocationInfo} [info] location info of the resource
     */
    constructor(info?: LocationInfo);
    /**
     * @type {LocationInfo}
     */
    info: LocationInfo;
    /**
     * Return the location information.
     *
     * @returns {LocationInfo} the location coordinates
     */
    getLocation(): LocationInfo;
}
