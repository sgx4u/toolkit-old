import {
    durationFieldNames,
    readDuration,
    type DurationFieldNameType,
} from "../utils/duration.util.js";
import { isArgumentsObject } from "../utils/arguments.util.js";
import { readLocale } from "../utils/locale.util.js";
import { formatClockText } from "../utils/duration-text.util.js";
import type { DurationType } from "../types/duration.type.js";
import type { FormatDurationArgumentsType } from "./format-duration.type.js";

const singularUnit: Readonly<Record<DurationFieldNameType, string>> = {
    years: "year",
    months: "month",
    weeks: "week",
    days: "day",
    hours: "hour",
    minutes: "minute",
    seconds: "second",
    milliseconds: "millisecond",
};

/**
 * Formats a duration as text such as `1 hour, 30 minutes`.
 *
 * The call takes the duration itself or one arguments object. An object
 * that has a `duration` field is the arguments object. Uses
 * `Intl.DurationFormat` when the runtime has it and the duration is
 * positive. Otherwise each unit is formatted with `Intl.NumberFormat` and
 * joined with `Intl.ListFormat`, so zero is `0 seconds` and each negative
 * unit has its own sign, such as `-1 day, -2 hours`, in every runtime.
 * `"digital"` is the clock text of `formatDurationAsClock` in every runtime
 * and locale: ASCII digits and `:`, hours padded to two digits, and
 * milliseconds only when there are some. A duration with years or months
 * has no clock text. A duration, `style`, or `locale` that is not usable is
 * `undefined`.
 *
 * @returns The localized text, or `undefined` when the duration cannot be written.
 * @example
 * formatDuration({ duration: { hours: 1, minutes: 30 }, locale: "en" }) // "1 hour, 30 minutes"
 * formatDuration({
 *     duration: { hours: 1, minutes: 30 },
 *     locale: "en",
 *     style: "short",
 * }) // "1 hr, 30 min"
 * formatDuration({ duration: { hours: -1 }, locale: "en" }) // "-1 hour"
 * formatDuration({ duration: {}, locale: "en" }) // "0 seconds"
 * @see {@link formatDurationCompact} Writes symbols such as `1h 30m`.
 * @see {@link formatDurationAsClock} Writes `HH:mm:ss`.
 * @see {@link formatIsoDuration} Writes an ISO 8601 duration.
 * @see {@link differenceAsDuration} Breaks the distance from `earlier` to `later` into a duration.
 * @see {@link parseDurationText} Parses English duration text.
 * @see {@link getEstimatedCompletion} Estimates remaining time that this function can write.
 */
export function formatDuration(
    input: DurationType | FormatDurationArgumentsType,
): string | undefined {
    const {
        duration,
        style = "long",
        locale,
    }: FormatDurationArgumentsType = isArgumentsObject(input) &&
    "duration" in input
        ? input
        : { duration: input };
    if (
        style !== "long" &&
        style !== "short" &&
        style !== "narrow" &&
        style !== "digital"
    ) {
        return undefined;
    }

    if (locale !== undefined && readLocale({ locale }) === undefined) {
        return undefined;
    }

    const checked = readDuration(duration);
    if (checked === undefined) return undefined;
    if (style === "digital") {
        if ((checked.years ?? 0) !== 0 || (checked.months ?? 0) !== 0) {
            return undefined;
        }

        return formatClockText({
            duration: checked,
            alwaysShowHours: true,
            showMilliseconds: "auto",
        });
    }

    const DurationFormat = (
        Intl as unknown as {
            DurationFormat?: new (
                locales?: string | readonly string[],
                formatOptions?: { style?: string },
            ) => { format: (value: typeof checked) => string };
        }
    ).DurationFormat;
    // Intl.DurationFormat writes an empty string for zero and one sign for a
    // negative duration, so those take the units below in every runtime.
    const values = durationFieldNames.map((name) => checked[name] ?? 0);
    const isPositive =
        values.some((value) => value > 0) &&
        values.every((value) => value >= 0);
    if (DurationFormat !== undefined && isPositive) {
        try {
            return new DurationFormat(locale, { style }).format(checked);
        } catch {
            // The runtime cannot format this locale; the units below can.
        }
    }

    try {
        const parts: string[] = [];
        for (const fieldName of durationFieldNames) {
            const fieldValue = checked[fieldName];
            if (fieldValue === undefined || fieldValue === 0) {
                continue;
            }

            const unit = singularUnit[fieldName];
            parts.push(
                new Intl.NumberFormat(locale, {
                    style: "unit",
                    unit,
                    unitDisplay: style,
                }).format(fieldValue),
            );
        }

        if (parts.length === 0) {
            return new Intl.NumberFormat(locale, {
                style: "unit",
                unit: "second",
                unitDisplay: style,
            }).format(0);
        }

        return new Intl.ListFormat(locale, { type: "unit", style }).format(
            parts,
        );
    } catch {
        return undefined;
    }
}
