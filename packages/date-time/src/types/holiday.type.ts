import type { CalendarDateType, WeekdayType } from "./time.type.js";

/** How a holiday is classified. */
export type HolidayCategoryType = "public" | "bank" | "optional" | "observance";

/** How a holiday moves when it falls on a weekend. */
export type ObservancePolicyType =
    | "none"
    | "nearest-weekday"
    | "next-weekday"
    | "next-monday"
    | "sunday-to-monday";

/** A rule that places one holiday on the calendar. */
export type HolidayDateRuleType =
    | { readonly kind: "fixed"; readonly month: number; readonly day: number }
    | {
          readonly kind: "nth-weekday";
          readonly month: number;
          readonly weekday: WeekdayType;
          readonly occurrence: number;
      }
    | {
          readonly kind: "easter-offset";
          readonly days: number;
          readonly tradition?: "western" | "orthodox";
      }
    | {
          readonly kind: "intl-calendar";
          /** An `Intl` calendar, such as `"hebrew"` or `"islamic-umalqura"`. */
          readonly calendar: string;
          /**
           * The month of that calendar. Hebrew months count from Tishri (1);
           * Adar I is 6 and only leap years have it, Adar and Adar II are 7,
           * and Nisan is 8. A Chinese or Korean leap month matches no rule.
           */
          readonly month: number;
          readonly day: number;
      }
    | {
          readonly kind: "year-table";
          readonly dates: Readonly<Record<number, Readonly<CalendarDateType>>>;
      }
    | {
          /**
           * Japan's substitute and citizen's holidays. For a holiday on a
           * Sunday, the next day that is not a holiday is one too. From
           * 1986, so is a day between two holidays that is not a Sunday.
           */
          readonly kind: "japan-rest-days";
      };

/** One named holiday and the rule that places it. */
export type HolidayRuleType = {
    /** The holiday's name. */
    readonly name: string;
    /**
     * Classification shown to callers.
     *
     * @defaultValue `"public"`
     */
    readonly type?: HolidayCategoryType;
    /** The rule that places the holiday on the calendar. */
    readonly date: HolidayDateRuleType;
    /**
     * Substitute day when the holiday falls on a weekend.
     *
     * @defaultValue `"none"`
     */
    readonly observed?: ObservancePolicyType;
    /**
     * First year the rule is active, inclusive.
     *
     * @defaultValue No lower bound.
     */
    readonly activeFromYear?: number;
    /**
     * Last year the rule is active, inclusive.
     *
     * @defaultValue No upper bound.
     */
    readonly activeUntilYear?: number;
};

/** A holiday as it falls in one year, including the substitute day. */
export type HolidayType = {
    /** The holiday's name. */
    name: string;
    /** How the holiday is classified. */
    type: HolidayCategoryType;
    /** The calendar date the rule names. */
    date: CalendarDateType;
    /** The date to close, after a weekend observance rule. */
    observedDate: CalendarDateType;
};
