import {
    getHolidaysInYear,
    type CalendarDateType,
    type ConfiguredHolidayType,
    type HolidayRuleType,
} from "@sgx4u/date-time-toolkit";

/**
 * The holidays of `rules` in one year as `{ date, name }`, with the observed
 * day as `date`.
 *
 * @returns The list, or `undefined` when `year` is not an integer in the `Date` range.
 */
export function configuredHolidaysInYear({
    year,
    rules,
}: {
    year: number;
    rules: readonly HolidayRuleType[];
}): ConfiguredHolidayType[] | undefined {
    return getHolidaysInYear({ year, rules })?.map((holiday) => ({
        date: formatCalendarText(holiday.observedDate),
        name: holiday.name,
    }));
}

/** Writes a calendar date as `YYYY-MM-DD`, and a year outside 0 through 9999 with a sign and six digits. */
function formatCalendarText({ year, month, day }: CalendarDateType): string {
    const yearText =
        year >= 0 && year <= 9999
            ? pad(year, 4)
            : `${year < 0 ? "-" : "+"}${pad(Math.abs(year), 6)}`;

    return `${yearText}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** Writes a number with zeros in front, up to `length` digits. */
function pad(value: number, length: number): string {
    return String(value).padStart(length, "0");
}
