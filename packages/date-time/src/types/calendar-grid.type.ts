/**
 * One cell of a month grid. `date` is the start of that day in the zone.
 */
export type MonthCalendarDayType = {
    date: Date;
    isInMonth: boolean;
};

/** Seven days of a month grid, starting on the requested weekday. */
export type MonthCalendarWeekType = {
    days: MonthCalendarDayType[];
};

/** The weeks that cover one month, including leading and trailing days. */
export type MonthCalendarGridType = {
    year: number;
    month: number;
    weeks: MonthCalendarWeekType[];
};
