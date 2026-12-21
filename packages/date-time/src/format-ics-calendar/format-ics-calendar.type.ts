import type { IcsCalendarEventType } from "../types/ics.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import type {
    NowOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type FormatIcsCalendarArgumentsType = NowOptionsType &
    TimeZoneOptionsType & {
        /** The events to write, in this order. */
        events: readonly IcsCalendarEventType[];
        /**
         * The `PRODID` property.
         *
         * @defaultValue `"-//sgx4u//date-time-toolkit//EN"`
         */
        productId?: string;
        /**
         * The instant written as `DTSTAMP`.
         *
         * @defaultValue `Date.now()`, read on each call.
         */
        now?: DateInputType;
    };
