import type { DateInputType } from "../types/date-input.type.js";

export type GetFiscalYearArgumentsType = {
    /** The date to label. */
    date: DateInputType;
    /**
     * Month the fiscal year starts, from `1` through `12`. April is `4`.
     */
    fiscalYearStartMonth: number;
    /**
     * Which calendar year labels the fiscal year.
     *
     * @defaultValue `"end-year"`
     */
    fiscalYearLabel?: "start-year" | "end-year";
    /**
     * An IANA time zone name, `"UTC"`, or a fixed offset (`+05:30`, `+0530`,
     * or `+05`). The fiscal year is the wall-clock year in this zone.
     *
     * @defaultValue The system time zone, read on each call.
     */
    timeZone?: string;
};
