import { readDateInput } from "../utils/date-input.util.js";
import { fiscalQuarterOf, readFiscalSettings } from "../utils/fiscal.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetFiscalQuarterArgumentsType } from "./get-fiscal-quarter.type.js";

/**
 * Returns the quarter inside the fiscal year, from 1 through 4.
 *
 * The first quarter starts on `fiscalYearStartMonth`. The label of the
 * fiscal year does not change the quarter. The month is read in
 * `timeZone`. A date that is not a real date, a missing or unusable start
 * month, an unknown `fiscalYearLabel`, or a time zone the runtime cannot
 * use gives `undefined`. The input is not mutated.
 *
 * @returns `1`, `2`, `3`, or `4`, or `undefined` when the inputs are not usable.
 * @example
 * getFiscalQuarter({ date: "2026-04-01T00:00:00Z", fiscalYearStartMonth: 4, timeZone: "UTC" }) // 1
 * getFiscalQuarter({ date: "2026-07-01T00:00:00Z", fiscalYearStartMonth: 4, timeZone: "UTC" }) // 2
 * getFiscalQuarter({ date: "2026-03-31T00:00:00Z", fiscalYearStartMonth: 4, timeZone: "UTC" }) // 4
 * @see {@link getFiscalYear} Returns the fiscal year label of a date.
 * @see {@link getFiscalYearInterval} Returns the half-open interval of a fiscal year.
 * @see {@link getQuarter} Returns the calendar quarter.
 */
export function getFiscalQuarter(
    getFiscalQuarterArguments: GetFiscalQuarterArgumentsType,
): 1 | 2 | 3 | 4 | undefined {
    const settings = readFiscalSettings({
        options: getFiscalQuarterArguments,
    });
    if (settings === undefined) return undefined;

    const timeZone = resolveTimeZone({
        timeZone: getFiscalQuarterArguments.timeZone,
    });
    if (timeZone === undefined) return undefined;

    const instant = readDateInput({
        value: getFiscalQuarterArguments.date,
        timeZone,
    });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone,
    });
    return fiscalQuarterOf({ date: parts, settings });
}
