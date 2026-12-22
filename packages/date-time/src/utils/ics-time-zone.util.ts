import { windowsTimeZonesText } from "../data/windows-time-zones.data.js";
import {
    daysInGregorianMonth,
    isoWeekdayNumber,
    readUtcParts,
} from "./gregorian.util.js";
import {
    escapeIcsText,
    type IcsComponentType,
    type IcsLineType,
    unescapeIcsText,
} from "./ics-text.util.js";
import { formatIcsStamp, parseIcsStamp } from "./ics-date.util.js";
import { formatOffsetText, parseOffsetText } from "./offset-text.util.js";
import {
    adjacentOccurrence,
    parseRecurrenceText,
    weekdayTokens,
} from "./recurrence.util.js";
import { isAcceptedTimeZone, offsetMillisecondsAt } from "./time-zone.util.js";
import { transitionsBetween } from "./transition.util.js";
import type { RecurrenceRuleType } from "../types/recurrence.type.js";

const millisecondsPerMinute = 60_000;

/** The years a `VTIMEZONE` lists after the last event or the current year. */
const yearsAhead = 10;

/** The most rules of one `VTIMEZONE` that are followed, above what any real zone needs. */
const maximumZoneRules = 64;

/** One offset change of a zone: its first moment in the wall time before it, and both offsets in minutes. */
type OnsetType = { wall: number; before: number; after: number };

/** A `STANDARD` or `DAYLIGHT` block that was read: the wall times it starts at, and both offsets in minutes. */
type ObservanceType = {
    onsets: number[];
    rule: RecurrenceRuleType | undefined;
    before: number;
    after: number;
};

/** Gives the offset in minutes, by the wall time, of a zone that a file describes. */
export type FileTimeZoneType = (wall: number) => number;

/**
 * Writes the `VTIMEZONE` of a zone, from before `from` until ten years after
 * `to`.
 *
 * Changes that fall on the same weekday of the month in every one of the last
 * ten years become a yearly rule without an end. The others are listed one by
 * one.
 */
export function formatIcsTimeZone({
    timeZone,
    from,
    to,
}: {
    timeZone: string;
    from: number;
    to: number;
}): string[] {
    const start = Date.UTC(readUtcParts(from).year - 1, 0, 1);
    const endYear = readUtcParts(to).year + yearsAhead;
    const onsets = transitionsBetween({
        start,
        end: Date.UTC(endYear + 1, 0, 1),
        timeZone,
    }).map(
        ({ instant, offsetMinutesBefore, offsetMinutesAfter }): OnsetType => ({
            wall:
                instant.getTime() + offsetMinutesBefore * millisecondsPerMinute,
            before: offsetMinutesBefore,
            after: offsetMinutesAfter,
        }),
    );
    const groups = new Map<string, OnsetType[]>();
    for (const onset of onsets) {
        const key = `${onset.before} ${onset.after}`;
        const group = groups.get(key);
        if (group === undefined) groups.set(key, [onset]);
        else group.push(onset);
    }

    // The offset in force before the first change is stated too, so that
    // every event has an observance at or before it.
    const offset =
        offsetMillisecondsAt({ epochMilliseconds: start, timeZone }) /
        millisecondsPerMinute;
    const blocks = [
        formatObservance({
            onsets: [
                {
                    wall: start + offset * millisecondsPerMinute,
                    before: offset,
                    after: offset,
                },
            ],
        }),
    ];
    for (const group of groups.values()) {
        const { rule, length } = findYearlyRule({ onsets: group, endYear });
        const listed = group.slice(0, group.length - length);
        if (listed.length > 0)
            blocks.push(formatObservance({ onsets: listed }));
        if (length > 0) {
            blocks.push(
                formatObservance({ onsets: group.slice(-length), rule }),
            );
        }
    }

    return [
        "BEGIN:VTIMEZONE",
        `TZID:${escapeIcsText(timeZone)}`,
        ...blocks.flat(),
        "END:VTIMEZONE",
    ];
}

/** Writes a `STANDARD` or `DAYLIGHT` block that starts at the first onset, and repeats by `rule` or at the others. */
function formatObservance({
    onsets,
    rule,
}: {
    onsets: readonly OnsetType[];
    rule?: string | undefined;
}): string[] {
    const { before, after } = onsets[0] as OnsetType;
    const kind = after > before ? "DAYLIGHT" : "STANDARD";
    const [first, ...others] = onsets.map(({ wall }) =>
        formatIcsStamp({ instant: wall, timeZone: "UTC" }),
    );

    return [
        `BEGIN:${kind}`,
        `DTSTART:${first}`,
        `TZOFFSETFROM:${formatOffset(before)}`,
        `TZOFFSETTO:${formatOffset(after)}`,
        ...(rule !== undefined
            ? [`RRULE:${rule}`]
            : others.length > 0
              ? [`RDATE:${others.join(",")}`]
              : []),
        `END:${kind}`,
    ];
}

/** Writes an offset as `+HHMM`, with seconds only when it has them. */
function formatOffset(offsetMinutes: number): string {
    return formatOffsetText({
        offsetMinutes,
        style: "basic",
        useZuluForZero: false,
    });
}

/**
 * Finds how many of the last onsets one yearly rule gives, such as the last
 * Sunday of March at one time of day.
 *
 * @returns The rule and how many onsets it covers, or a length of 0 when it would not cover ten years up to `endYear`.
 */
function findYearlyRule({
    onsets,
    endYear,
}: {
    onsets: readonly OnsetType[];
    endYear: number;
}): { rule: string; length: number } {
    const none = { rule: "", length: 0 };
    let shared: string[] = [];
    let length = 0;
    for (const { wall } of [...onsets].reverse()) {
        const parts = readUtcParts(wall);
        if (parts.year !== endYear - length) break;

        const token = weekdayTokens[isoWeekdayNumber(parts) - 1];
        const time = `${parts.month} ${wall % 86_400_000}`;
        const fits = [`${Math.ceil(parts.day / 7)}${token} ${time}`];
        if (parts.day + 7 > daysInGregorianMonth(parts)) {
            fits.unshift(`-1${token} ${time}`);
        }
        const kept =
            length === 0 ? fits : shared.filter((fit) => fits.includes(fit));
        if (kept.length === 0) break;

        shared = kept;
        length += 1;
    }
    if (length < yearsAhead) return none;

    const [weekday, month] = (shared[0] as string).split(" ");

    return {
        rule: `FREQ=YEARLY;BYMONTH=${month};BYDAY=${weekday}`,
        length,
    };
}

/**
 * Finds the zone a `TZID` names: an IANA name or a fixed offset, a Windows
 * name, or a path that ends in an IANA name, as some calendars write.
 */
export function readIcsTimeZoneName(name: string): string | undefined {
    if (isAcceptedTimeZone(name)) return name;

    const windowsZone = readWindowsZones().get(name);
    const segments = name.split("/");

    return [
        windowsZone,
        segments.length > 3 ? segments.slice(-3).join("/") : undefined,
        segments.length > 2 ? segments.slice(-2).join("/") : undefined,
    ].find((zone) => zone !== undefined && isAcceptedTimeZone(zone));
}

let windowsZones: ReadonlyMap<string, string> | undefined;

/** The IANA zone of each Windows name, read from the table on the first call. */
function readWindowsZones(): ReadonlyMap<string, string> {
    windowsZones ??= new Map(
        windowsTimeZonesText
            .split("\n")
            .map((line) => line.split("=") as [string, string]),
    );

    return windowsZones;
}

/**
 * Reads the zones a calendar describes, by `TZID`. A zone with a block that
 * cannot be read is left out, because the other blocks would give wrong times.
 */
export function readFileTimeZones(
    calendar: IcsComponentType,
): Map<string, FileTimeZoneType> {
    const zones = new Map<string, FileTimeZoneType>();
    for (const component of calendar.children) {
        const id = component.lines.find((line) => line.name === "TZID");
        if (component.name !== "VTIMEZONE" || id === undefined) continue;

        const blocks = component.children.map(readObservance);
        const observances = blocks.filter((block) => block !== undefined);
        if (observances.length < blocks.length) continue;

        const rules = observances.filter(({ rule }) => rule !== undefined);
        if (observances.length === 0 || rules.length > maximumZoneRules) {
            continue;
        }

        zones.set(unescapeIcsText(id.value), createFileTimeZone(observances));
    }

    return zones;
}

/** Reads a `STANDARD` or `DAYLIGHT` block, or gives `undefined` when a part it needs is missing. */
function readObservance(
    component: IcsComponentType,
): ObservanceType | undefined {
    const named = (name: string): IcsLineType[] =>
        component.lines.filter((line) => line.name === name);
    const before = parseOffsetText(
        named("TZOFFSETFROM")[0]?.value.trim() ?? "",
    );
    const after = parseOffsetText(named("TZOFFSETTO")[0]?.value.trim() ?? "");
    const start = named("DTSTART")[0]?.value ?? "";
    const onsets = [
        start,
        ...named("RDATE").flatMap(({ value }) => value.split(",")),
    ]
        .map((stamp) => parseIcsStamp({ stamp, timeZone: "UTC" })?.getTime())
        .filter((onset) => onset !== undefined);
    if (before === undefined || after === undefined || onsets.length === 0) {
        return undefined;
    }

    const ruleText = named("RRULE")[0]?.value;
    if (ruleText === undefined) {
        return { onsets, rule: undefined, before, after };
    }

    const rule = parseRecurrenceText({
        value: `DTSTART:${start}\nRRULE:${ruleText}`,
    });

    return rule !== undefined && isClockChangeRule(rule)
        ? { onsets, rule, before, after }
        : undefined;
}

/**
 * Whether a rule names days of a year, as every clock change does. A rule
 * that repeats within a day could give millions of changes to walk through.
 */
function isClockChangeRule(rule: RecurrenceRuleType): boolean {
    const timesOfDay = [rule.byHour, rule.byMinute, rule.bySecond];

    return (
        rule.frequency === "yearly" &&
        rule.bySetPosition === undefined &&
        timesOfDay.every((times) => (times?.length ?? 1) === 1)
    );
}

/** Turns the blocks of a zone into a lookup. The changes of a year are worked out once, latest first. */
function createFileTimeZone(
    observances: readonly ObservanceType[],
): FileTimeZoneType {
    const years = new Map<number, OnsetType[]>();

    return (wall) => {
        const { year } = readUtcParts(wall);
        let onsets = years.get(year);
        if (onsets === undefined) {
            onsets = observances
                .flatMap((observance) => onsetsAround({ observance, year }))
                .sort((first, second) => second.wall - first.wall);
            years.set(year, onsets);
        }
        const current = onsets.find((onset) => onset.wall <= wall);
        const first = observances.reduce((earliest, observance) =>
            (observance.onsets[0] as number) < (earliest.onsets[0] as number)
                ? observance
                : earliest,
        );

        return current?.after ?? first.before;
    };
}

/** The last onset of a block before a year, and its onsets in that year. */
function onsetsAround({
    observance: { onsets, rule, before, after },
    year,
}: {
    observance: ObservanceType;
    year: number;
}): OnsetType[] {
    const yearStart = Date.UTC(year, 0, 1);
    const yearEnd = Date.UTC(year + 1, 0, 1);
    const walls = onsets.filter((wall) => wall < yearEnd);
    if (rule !== undefined) {
        // Outlook starts its rules in 1601. A yearly rule without a count
        // gives the same days from any later year, and those are found fast.
        const start = readUtcParts(rule.start.getTime());
        const canMove = rule.count === undefined && (rule.interval ?? 1) === 1;
        const nearby = canMove
            ? {
                  ...rule,
                  start: new Date(
                      rule.start.getTime() +
                          Math.max(
                              0,
                              Date.UTC(year - 2, 0, 1) -
                                  Date.UTC(start.year, 0, 1),
                          ),
                  ),
              }
            : rule;
        let now = yearEnd;
        while (now >= yearStart) {
            const onset = adjacentOccurrence({
                rule: nearby,
                now,
                direction: -1,
                includeNow: false,
            })?.getTime();
            if (onset === undefined) break;

            walls.push(onset);
            now = onset;
        }
    }

    return walls.map((wall) => ({ wall, before, after }));
}
