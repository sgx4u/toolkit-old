import { endOfInstant, startOfInstant } from "../utils/arithmetic.util.js";
import { dateFromInstant, readDateInput } from "../utils/date-input.util.js";
import { readIntervalOrUndefined } from "../utils/interval.util.js";
import {
    resolveTimeZone,
    resolveWeekStartsOn,
} from "../utils/time-zone.util.js";
import { readBoundaryUnit } from "../utils/unit.util.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { IntervalType } from "../types/interval.type.js";
import type { TimeUnitType, WeekdayType } from "../types/time.type.js";
import type {
    BucketDatesByUnitArgumentsType,
    BucketDatesByUnitItemArgumentsType,
    DateBucketType,
    ItemDateBucketType,
} from "./bucket-dates-by-unit.type.js";

const maximumBucketCount = 100_000;

type ResolvedEntryType<Item> = {
    item: Item;
    instant: number;
};

/**
 * Groups dates into consecutive calendar buckets of one unit.
 *
 * Each bucket is half-open: `start` is the first millisecond of the unit,
 * and `end` is the first millisecond of the next unit, so `end` is
 * excluded. `endOfUnit` is one millisecond before that `end`. Buckets
 * follow `startOfUnit`, including its `timeZone`, `weekStartsOn`, and
 * daylight-saving handling: a skipped midnight moves the start forward,
 * and a day the zone skipped whole has no bucket of its own. Every unit
 * from the first valid date through the last is present, empty ones
 * included. With `interval`, buckets cover every unit that overlaps the
 * half-open interval, and dates outside the interval are left out. An
 * empty interval, or a list with no valid date and no `interval`, gives
 * `[]`. Invalid dates are skipped. Items keep input order. Date items
 * are new `Date` objects; other items are the same references. The
 * inputs are not mutated. An unusable unit, zone, `weekStartsOn`, or
 * interval, or a range that would need more than 100000 buckets, gives
 * `undefined`.
 *
 * @returns Buckets in time order, or `undefined` when the call has no usable answer.
 * @example
 * bucketDatesByUnit({
 *     dates: ["2026-01-01T08:00:00Z", "2026-01-03T18:00:00Z", "2026-01-01T20:00:00Z"],
 *     unit: "day",
 *     timeZone: "UTC",
 * })?.map((bucket) => [bucket.start.toISOString(), bucket.items.length])
 * // [["2026-01-01T00:00:00.000Z", 2], ["2026-01-02T00:00:00.000Z", 0], ["2026-01-03T00:00:00.000Z", 1]]
 * @example
 * bucketDatesByUnit({
 *     dates: [{ at: "2026-01-02T12:00:00Z" }, { at: "2026-01-01T12:00:00Z" }],
 *     unit: "day",
 *     timeZone: "UTC",
 *     getDate: (item) => item.at,
 * })?.map((bucket) => bucket.items.map((item) => item.at))
 * // [["2026-01-01T12:00:00Z"], ["2026-01-02T12:00:00Z"]]
 * @see {@link startOfUnit} Returns the first millisecond of a unit.
 * @see {@link endOfUnit} Returns the last millisecond of a unit.
 * @see {@link createInterval} Builds a half-open interval.
 * @see {@link listDatesInInterval} Lists the dates inside an interval.
 * @see {@link splitInterval} Cuts an interval into pieces of a fixed step.
 * @see {@link isSameUnit} Reports whether two dates fall in the same unit.
 */
export function bucketDatesByUnit(
    bucketDatesByUnitArguments: BucketDatesByUnitArgumentsType,
): DateBucketType[] | undefined;
export function bucketDatesByUnit<Item>(
    bucketDatesByUnitArguments: BucketDatesByUnitItemArgumentsType<Item>,
): ItemDateBucketType<Item>[] | undefined;
export function bucketDatesByUnit<Item>(
    bucketDatesByUnitArguments:
        | BucketDatesByUnitArgumentsType
        | BucketDatesByUnitItemArgumentsType<Item>,
): DateBucketType[] | ItemDateBucketType<Item>[] | undefined {
    const {
        dates,
        unit,
        timeZone,
        weekStartsOn,
        interval: intervalInput,
        getDate,
    } = bucketDatesByUnitArguments as BucketDatesByUnitArgumentsType & {
        getDate?: (item: Item) => DateInputType;
    };
    const zone = resolveTimeZone({ timeZone });
    const boundaryUnit = readBoundaryUnit(unit);
    const weekStart = resolveWeekStartsOn({ weekStartsOn });
    if (
        zone === undefined ||
        boundaryUnit === undefined ||
        weekStart === undefined
    ) {
        return undefined;
    }

    const interval =
        intervalInput === undefined
            ? undefined
            : readIntervalOrUndefined({
                  value: intervalInput,
                  timeZone: zone,
              });
    if (intervalInput !== undefined && interval === undefined) {
        return undefined;
    }

    const resolved = resolveEntries({
        dates: dates as readonly (DateInputType | Item)[],
        getDate,
        timeZone: zone,
        interval,
    });
    const range = bucketRange({
        resolved,
        interval,
        unit: boundaryUnit,
        timeZone: zone,
        weekStartsOn: weekStart,
    });
    if (range === "empty") return [];

    const buckets = listBuckets({
        firstStart: range.firstStart,
        lastStart: range.lastStart,
        unit: boundaryUnit,
        timeZone: zone,
        weekStartsOn: weekStart,
    });
    if (buckets === undefined) return undefined;

    placeEntries({
        resolved,
        buckets,
        unit: boundaryUnit,
        timeZone: zone,
        weekStartsOn: weekStart,
    });
    return buckets as DateBucketType[] | ItemDateBucketType<Item>[];
}

/** Reads each item's date, skipping invalid dates and dates outside `interval`. */
function resolveEntries<Item>({
    dates,
    getDate,
    timeZone,
    interval,
}: {
    dates: readonly (DateInputType | Item)[];
    getDate: ((item: Item) => DateInputType) | undefined;
    timeZone: string;
    interval: IntervalType | undefined;
}): ResolvedEntryType<Date | Item>[] {
    const intervalStart = interval?.start.getTime();
    const intervalEnd = interval?.end.getTime();
    const resolved: ResolvedEntryType<Date | Item>[] = [];
    for (const entry of dates) {
        const value =
            getDate === undefined
                ? (entry as DateInputType)
                : getDate(entry as Item);
        const date = readDateInput({ value, timeZone });
        if (date === undefined) continue;

        const instant = date.getTime();
        if (
            intervalStart !== undefined &&
            intervalEnd !== undefined &&
            (instant < intervalStart || instant >= intervalEnd)
        ) {
            continue;
        }

        resolved.push({
            item: getDate === undefined ? date : (entry as Item),
            instant,
        });
    }

    return resolved;
}

/**
 * The first and last unit starts the buckets cover.
 *
 * @returns The range, or `"empty"` when there is nothing to cover.
 */
function bucketRange<Item>({
    resolved,
    interval,
    unit,
    timeZone,
    weekStartsOn,
}: {
    resolved: readonly ResolvedEntryType<Item>[];
    interval: IntervalType | undefined;
    unit: TimeUnitType | "decade";
    timeZone: string;
    weekStartsOn: WeekdayType;
}): { firstStart: number; lastStart: number } | "empty" {
    if (interval !== undefined) {
        const intervalStart = interval.start.getTime();
        const intervalEnd = interval.end.getTime();
        if (intervalEnd === intervalStart) return "empty";

        return {
            firstStart: startOfInstant({
                epochMilliseconds: intervalStart,
                unit,
                timeZone,
                weekStartsOn,
            }),
            lastStart: startOfInstant({
                epochMilliseconds: intervalEnd - 1,
                unit,
                timeZone,
                weekStartsOn,
            }),
        };
    }

    if (resolved.length === 0) return "empty";

    let earliest = resolved[0]!.instant;
    let latest = earliest;
    for (const entry of resolved) {
        if (entry.instant < earliest) earliest = entry.instant;
        if (entry.instant > latest) latest = entry.instant;
    }

    return {
        firstStart: startOfInstant({
            epochMilliseconds: earliest,
            unit,
            timeZone,
            weekStartsOn,
        }),
        lastStart: startOfInstant({
            epochMilliseconds: latest,
            unit,
            timeZone,
            weekStartsOn,
        }),
    };
}

/** Consecutive buckets from `firstStart` through `lastStart`. */
function listBuckets({
    firstStart,
    lastStart,
    unit,
    timeZone,
    weekStartsOn,
}: {
    firstStart: number;
    lastStart: number;
    unit: TimeUnitType | "decade";
    timeZone: string;
    weekStartsOn: WeekdayType;
}): DateBucketType[] | undefined {
    const buckets: DateBucketType[] = [];
    let cursor = firstStart;
    while (cursor <= lastStart) {
        if (buckets.length === maximumBucketCount) return undefined;

        const next = nextUnitStart({
            epochMilliseconds: cursor,
            unit,
            timeZone,
            weekStartsOn,
        });
        if (!(next > cursor)) return undefined;

        const start = dateFromInstant(cursor);
        const end = dateFromInstant(next);
        if (start === undefined || end === undefined) return undefined;

        buckets.push({ start, end, items: [] });
        cursor = next;
    }

    return buckets;
}

/** The first millisecond of the unit after the one that starts at `epochMilliseconds`. */
function nextUnitStart({
    epochMilliseconds,
    unit,
    timeZone,
    weekStartsOn,
}: {
    epochMilliseconds: number;
    unit: TimeUnitType | "decade";
    timeZone: string;
    weekStartsOn: WeekdayType;
}): number {
    return (
        endOfInstant({
            epochMilliseconds,
            unit,
            timeZone,
            weekStartsOn,
        }) + 1
    );
}

/** Puts each resolved entry in its bucket, keeping input order. */
function placeEntries<Item>({
    resolved,
    buckets,
    unit,
    timeZone,
    weekStartsOn,
}: {
    resolved: readonly ResolvedEntryType<Item>[];
    buckets: (DateBucketType | ItemDateBucketType<Item>)[];
    unit: TimeUnitType | "decade";
    timeZone: string;
    weekStartsOn: WeekdayType;
}): void {
    const indexByStart = new Map<number, number>();
    for (const [index, bucket] of buckets.entries()) {
        indexByStart.set(bucket.start.getTime(), index);
    }

    for (const entry of resolved) {
        const start = startOfInstant({
            epochMilliseconds: entry.instant,
            unit,
            timeZone,
            weekStartsOn,
        });
        const index = indexByStart.get(start);
        if (index === undefined) continue;

        (buckets[index]!.items as Item[]).push(entry.item);
    }
}
