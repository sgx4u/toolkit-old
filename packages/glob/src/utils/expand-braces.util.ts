import { readClassEnds } from "./read-class-ends.util.js";

/** Most alternatives the braces of one pattern may expand into. */
const maximumBraceAlternatives = 256;

/** Most characters read while expanding the braces of one pattern. */
const maximumCharactersRead = 4_000_000;

/** Deepest `{a,b}` nesting a pattern may use. */
const maximumBraceNesting = 64;

/** The body of a number range, such as `1..5` or `01..12..2`. */
const numberRangePattern = /^(-?\d+)\.\.(-?\d+)(?:\.\.(-?\d+))?$/;

/** One brace group that expands, from its `{` to just past its `}`. */
type BraceGroupType = {
    start: number;
    end: number;
    options: string[];
};

/**
 * Expands `{a,b}` and `{1..5}` into separate patterns. `undefined` means
 * the pattern passes the alternative limit or the nesting limit.
 */
export function expandBraces(pattern: string): string[] | undefined {
    const finished: string[] = [];
    const pending: string[] = [pattern];
    // A range of one number expands without adding an alternative, so the
    // text read is bounded as well.
    let charactersRead = 0;
    while (pending.length > 0) {
        const current = pending.pop() as string;
        charactersRead += current.length;
        if (charactersRead > maximumCharactersRead) return undefined;
        const group = findBraceGroup(current);
        if (group === null) return undefined;
        if (group === undefined) {
            finished.push(current);
            continue;
        }
        const total = finished.length + pending.length + group.options.length;
        if (total > maximumBraceAlternatives) return undefined;
        for (let index = group.options.length - 1; index >= 0; index -= 1) {
            pending.push(
                `${current.slice(0, group.start)}${group.options[index]}${current.slice(group.end)}`,
            );
        }
    }

    return finished;
}

/**
 * Finds the first brace group that expands, skipping classes and escapes.
 * `null` means groups nest deeper than the limit.
 */
function findBraceGroup(pattern: string): BraceGroupType | null | undefined {
    if (!pattern.includes("{")) return undefined;

    const classEnds = readClassEnds(pattern);
    const open: { start: number; commas: number[]; depth: number }[] = [];
    let first: { start: number; end: number; commas: number[] } | undefined;
    let index = 0;
    while (index < pattern.length) {
        const character = pattern.charAt(index);
        if (character === "\\") {
            index += 2;
            continue;
        }
        const classEnd = character === "[" ? (classEnds[index] as number) : -1;
        if (classEnd >= 0) {
            index = classEnd;
            continue;
        }
        if (character === "{") {
            open.push({ start: index, commas: [], depth: 0 });
        } else if (character === ",") {
            open[open.length - 1]?.commas.push(index);
        } else if (character === "}" && open.length > 0) {
            const group = open.pop() as (typeof open)[number];
            const depth = group.depth + (group.commas.length > 0 ? 1 : 0);
            if (depth > maximumBraceNesting) return null;
            const parent = open[open.length - 1];
            if (parent !== undefined) {
                parent.depth = Math.max(parent.depth, depth);
            }
            const isExpandable =
                group.commas.length > 0 ||
                numberRangePattern.test(pattern.slice(group.start + 1, index));
            if (
                isExpandable &&
                (first === undefined || group.start < first.start)
            ) {
                first = {
                    start: group.start,
                    end: index + 1,
                    commas: group.commas,
                };
            }
        }
        index += 1;
    }
    if (first === undefined) return undefined;

    return {
        start: first.start,
        end: first.end,
        options: readOptions(pattern, first),
    };
}

/** The texts one brace group stands for. */
function readOptions(
    pattern: string,
    group: { start: number; end: number; commas: number[] },
): string[] {
    if (group.commas.length === 0) {
        return listRange(pattern.slice(group.start + 1, group.end - 1));
    }

    const options: string[] = [];
    let optionStart = group.start + 1;
    for (const comma of group.commas) {
        options.push(pattern.slice(optionStart, comma));
        optionStart = comma + 1;
    }
    options.push(pattern.slice(optionStart, group.end - 1));

    return options;
}

/**
 * Lists the numbers of a range body. A range too long to expand comes back
 * one past the limit, so the caller refuses it without building it.
 */
function listRange(body: string): string[] {
    const [, from = "", to = "", by = "1"] = numberRangePattern.exec(
        body,
    ) as RegExpExecArray;
    const first = Number(from);
    const last = Number(to);
    const step = Math.abs(Number(by)) || 1;
    const count = Math.floor(Math.abs(last - first) / step) + 1;
    if (
        !Number.isSafeInteger(first) ||
        !Number.isSafeInteger(last) ||
        !(count <= maximumBraceAlternatives)
    ) {
        return Array.from({ length: maximumBraceAlternatives + 1 }, () => "");
    }

    const isPadded = /^-?0\d/.test(from) || /^-?0\d/.test(to);
    const width = isPadded ? Math.max(from.length, to.length) : 0;
    const direction = last >= first ? step : -step;

    return Array.from({ length: count }, (_, position) =>
        padNumber(first + position * direction, width),
    );
}

/** Writes `value` with leading zeros up to `width`, the sign included. */
function padNumber(value: number, width: number): string {
    const sign = value < 0 ? "-" : "";

    return `${sign}${String(Math.abs(value)).padStart(width - sign.length, "0")}`;
}
