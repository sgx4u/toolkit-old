import type {
    DisambiguationOptionsType,
    LocaleOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";
import type { DateInputType } from "../types/date-input.type.js";

export type ParseDateWithPatternArgumentsType = TimeZoneOptionsType &
    LocaleOptionsType &
    DisambiguationOptionsType & {
        /** The text to parse. */
        value: string;
        /** The CLDR-style pattern. */
        pattern: string;
        /**
         * Fields missing from the pattern come from this instant. Omitted time
         * fields become zero when the pattern contains a date field.
         *
         * @defaultValue The current time.
         */
        referenceDate?: DateInputType;
    };
