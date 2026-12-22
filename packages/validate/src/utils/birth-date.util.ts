/**
 * Reports whether year, month and day form a real calendar date.
 *
 * A two-digit year below 20 is 2000 plus that year; otherwise it is 1900 plus
 * that year. `before` also requires the date to be today or earlier.
 *
 * @example
 * isCalendarDate("75", "03", "30") // true
 */
export function isCalendarDate(
    yearText: string,
    monthText: string,
    dayText: string,
    before = false,
): boolean {
    const yearNumber = Number.parseInt(yearText, 10);
    const monthNumber = Number.parseInt(monthText, 10);
    const dayNumber = Number.parseInt(dayText, 10);
    if (
        Number.isNaN(yearNumber) ||
        Number.isNaN(monthNumber) ||
        Number.isNaN(dayNumber)
    ) {
        return false;
    }

    let year = yearNumber;
    if (yearNumber < 20) year = 2000 + yearNumber;
    else if (yearNumber < 100) year = 1900 + yearNumber;

    const date = new Date(year, monthNumber - 1, dayNumber);
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== monthNumber - 1 ||
        date.getDate() !== dayNumber
    ) {
        return false;
    }

    return before ? date.getTime() <= Date.now() : true;
}

/**
 * Reports whether a compact date is a real calendar date.
 *
 * @example
 * isCompactDate("750330", "yymmdd") // true
 */
export function isCompactDate(
    text: string,
    format: "yymmdd" | "ddmmyy" | "yyyymmdd" | "ddmmyyy",
    before = false,
): boolean {
    if (format === "yymmdd") {
        return isCalendarDate(
            text.slice(0, 2),
            text.slice(2, 4),
            text.slice(4, 6),
            before,
        );
    }
    if (format === "ddmmyy") {
        return isCalendarDate(
            text.slice(4, 6),
            text.slice(2, 4),
            text.slice(0, 2),
            before,
        );
    }
    if (format === "yyyymmdd") {
        return isCalendarDate(
            text.slice(0, 4),
            text.slice(4, 6),
            text.slice(6, 8),
            before,
        );
    }

    const shortYear = Number.parseInt(text.slice(4, 7), 10);
    const year = `${shortYear < 800 ? "2" : "1"}${text.slice(4, 7)}`;
    return isCalendarDate(year, text.slice(2, 4), text.slice(0, 2), before);
}
