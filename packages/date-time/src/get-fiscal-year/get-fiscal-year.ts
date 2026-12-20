import { readDateInput } from "../utils/date-input.util.js";
import { fiscalYearOf, readFiscalSettings } from "../utils/fiscal.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetFiscalYearArgumentsType } from "./get-fiscal-year.type.js";

/**
 * Returns the fiscal year label for a date.
 *
 * With a start month of April and the default `"end-year"` label, 1 April
 * 2026 through 31 March 2027 is fiscal year 2027. `"start-year"` labels
 * that span 2026. A start month of January matches the calendar year. The
 * year is read from the wall-clock date in `timeZone`. A date that is not
 * a real date, a missing or unusable start month, an unknown
 * `fiscalYearLabel`, or a time zone the runtime cannot use gives
 * `undefined`. The input is not mutated.
 *
 * @example
 * getFiscalYear({ date: "2026-04-01T00:00:00Z", fiscalYearStartMonth: 4, timeZone: "UTC" }) // 2027
 * getFiscalYear({ date: "2026-04-01T00:00:00Z", fiscalYearStartMonth: 4, fiscalYearLabel: "start-year", timeZone: "UTC" }) // 2026
 * getFiscalYear({ date: "2026-03-31T00:00:00Z", fiscalYearStartMonth: 4, timeZone: "UTC" }) // 2026
 * getFiscalYear({ date: "2026-06-01T00:00:00Z", fiscalYearStartMonth: 1, timeZone: "UTC" }) // 2026
 * @see {@link getFiscalQuarter} Returns the quarter inside the fiscal year.
 * @see {@link getFiscalYearInterval} Returns the half-open interval of a fiscal year.
 * @see {@link getQuarter} Returns the calendar quarter.
 */
export function getFiscalYear(
    getFiscalYearArguments: GetFiscalYearArgumentsType,
): number | undefined {
    const settings = readFiscalSettings({ options: getFiscalYearArguments });
    if (settings === undefined) return undefined;

    const timeZone = resolveTimeZone({
        timeZone: getFiscalYearArguments.timeZone,
    });
    if (timeZone === undefined) return undefined;

    const instant = readDateInput({
        value: getFiscalYearArguments.date,
        timeZone,
    });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone,
    });
    return fiscalYearOf({ date: parts, settings });
}
