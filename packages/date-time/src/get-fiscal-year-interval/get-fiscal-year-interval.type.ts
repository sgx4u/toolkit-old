export type GetFiscalYearIntervalArgumentsType = {
    /** The fiscal year label, such as 2027 for an April-to-March year. */
    fiscalYear: number;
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
     * or `+05`). Midnight of the fiscal year is midnight in this zone.
     *
     * @defaultValue The system time zone, read on each call.
     */
    timeZone?: string;
};
