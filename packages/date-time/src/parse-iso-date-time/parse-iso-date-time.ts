import { isArgumentsObject } from "../utils/arguments.util.js";
import {
    dateFromLenientIso,
    parseLenientIsoDateTime,
} from "../utils/iso.util.js";
import {
    readTimeZoneName,
    resolveDisambiguation,
} from "../utils/time-zone.util.js";
import type { ParseIsoDateTimeArgumentsType } from "./parse-iso-date-time.type.js";

/**
 * Parses an ISO 8601, RFC 3339, or RFC 9557 date-time.
 *
 * The call takes the text itself or one arguments object. A `Z`,
 * `±HH:mm`, `±HHmm`, `±HH:mm:ss`, or `±HHmmss` offset places the instant.
 * A year may be an expanded year such as `+012345`. Extra fractional
 * digits are truncated to milliseconds. A bracketed zone that disagrees
 * with the offset gives `undefined`. Text with no offset gives
 * `undefined` unless `defaultTimeZone` is set. Impossible calendar days,
 * a leap second (`:60`), and an instant outside the `Date` range give
 * `undefined`. `"compatible"` moves a skipped time forward by the gap and
 * keeps the earlier instant of a repeated time. On 2024-03-10 in
 * `America/New_York`, `02:30` does not exist: `"compatible"` returns
 * `2024-03-10T07:30:00.000Z`, `"earlier"` returns
 * `2024-03-10T06:30:00.000Z`, and `"reject"` returns `undefined`. On the
 * 2024-11-03 overlap, `01:30` with the default keeps
 * `2024-11-03T05:30:00.000Z`, and `"later"` returns
 * `2024-11-03T06:30:00.000Z`. An unknown `disambiguation` or a
 * `defaultTimeZone` that is not a usable zone gives `undefined`.
 * A date-time without an offset on a day the zone skipped whole, such as
 * 2011-12-30 in `Pacific/Apia`, gives `undefined`.
 *
 * @example
 * parseIsoDateTime({
 *     value: "2026-11-26T03:30:00+05:30",
 * })?.toISOString(); // "2026-11-25T22:00:00.000Z"
 * parseIsoDateTime({
 *     value: "2026-11-26T00:00:00.123456Z",
 * })?.toISOString(); // "2026-11-26T00:00:00.123Z"
 * parseIsoDateTime({ value: "2026-11-26T03:30:00" }); // undefined
 * parseIsoDateTime({
 *     value: "2024-03-10T02:30:00",
 *     defaultTimeZone: "America/New_York",
 * })?.toISOString(); // "2024-03-10T07:30:00.000Z"
 * @see {@link parseIsoDate} Reads a calendar date as midnight.
 * @see {@link formatIsoDateTime} Writes an ISO date-time with a numeric offset.
 * @see {@link reviveIsoDateTimes} Converts the strict subset of these forms inside `JSON.parse`.
 */
export function parseIsoDateTime(
    input: string | ParseIsoDateTimeArgumentsType,
): Date | undefined {
    const {
        value,
        defaultTimeZone,
        disambiguation,
    }: ParseIsoDateTimeArgumentsType = isArgumentsObject(input)
        ? input
        : { value: input };
    const resolvedDisambiguation = resolveDisambiguation({
        value: disambiguation,
    });
    if (resolvedDisambiguation === undefined) return undefined;

    const zone =
        defaultTimeZone === undefined
            ? undefined
            : readTimeZoneName({ timeZone: defaultTimeZone });
    if (defaultTimeZone !== undefined && zone === undefined) return undefined;

    const parsed = parseLenientIsoDateTime(value);
    if (parsed === undefined) return undefined;

    return dateFromLenientIso({
        parsed,
        defaultTimeZone: zone,
        disambiguation: resolvedDisambiguation,
    });
}
