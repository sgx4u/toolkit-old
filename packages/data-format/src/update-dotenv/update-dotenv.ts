import {
    canFormatDotenvValue,
    formatDotenvLine,
    isDotenvKey,
    listDotenvEntries,
    needsDotenvQuotes,
    normalizeDotenv,
    readDotenv,
    type DotenvEntryType,
} from "../utils/dotenv.util.js";
import type { UpdateDotenvArgumentsType } from "./update-dotenv.type.js";

/** One key to set, or to remove when `value` is `undefined`. */
type ChangeType = { key: string; value: string | undefined };

/**
 * Changes, adds or removes values of `.env` text and keeps the rest.
 *
 * Comments, blank lines, the order, `export`, a comment after a value and the
 * line breaks stay as they are. A changed value is quoted as `formatDotenv`
 * quotes it, and a value that is already there keeps its line untouched. Of a
 * key that is written twice the last line is changed, because it is the one
 * that counts. A key the text does not have is added at the end. `undefined`
 * removes every line of the key, and leaves the comment lines above it.
 *
 * A key or a value that `formatDotenv` cannot write is not set, and so is a
 * change that would alter how another line is read; the old line stays.
 * Nothing throws and no input is mutated.
 *
 * @example
 * updateDotenv({ text: "# api\nexport PORT=3000 # local\n", values: { PORT: "80", HOST: "a.test" } })
 * // "# api\nexport PORT=80 # local\nHOST=a.test\n"
 * updateDotenv({ text: "A=1\nB=2\n", values: { A: undefined } }) // "B=2\n"
 * @see {@link parseDotenv} Reads the values.
 * @see {@link formatDotenv} Writes a record as a whole file.
 */
export function updateDotenv({
    text,
    values,
}: UpdateDotenvArgumentsType): string {
    const current = readDotenv(text);
    const changes: ChangeType[] = Object.keys(values)
        .map((key) => ({ key, value: values[key] }))
        .filter(({ key, value }) =>
            value === undefined
                ? current[key] !== undefined
                : value !== current[key] &&
                  isDotenvKey(key) &&
                  canFormatDotenvValue(value),
        );

    const result = applyChanges(text, changes);
    if (readsAs(result, current, changes)) return result;

    // Some change would disturb another line, so it is found and left out.
    return applyChanges(text, listSafeChanges(text, current, [], changes));
}

/**
 * `applied` and every change of `batch` that alters no other line. The batch
 * is halved until the faulty changes are alone, so a few of them in a long
 * list cost a few reads of the text.
 */
function listSafeChanges(
    text: string,
    current: Readonly<Record<string, string>>,
    applied: ChangeType[],
    batch: readonly ChangeType[],
): ChangeType[] {
    const all = [...applied, ...batch];
    if (readsAs(applyChanges(text, all), current, all)) return all;
    if (batch.length <= 1) return applied;

    const half = Math.ceil(batch.length / 2);
    const first = listSafeChanges(text, current, applied, batch.slice(0, half));

    return listSafeChanges(text, current, first, batch.slice(half));
}

/** The text with the changes written into its lines. */
function applyChanges(text: string, changes: readonly ChangeType[]): string {
    if (changes.length === 0) return text;

    const source = normalizeDotenv(text);
    const entries = listDotenvEntries(source);
    // Splitting on a group keeps each line break after its line.
    const parts = text.replace(/^\uFEFF/u, "").split(/(\r\n|\r|\n)/u);
    const lineEnding = parts[1] ?? "\n";
    const lineNumbers = createLineNumbers(source);
    const lastEntries = new Map(entries.map((entry) => [entry.key, entry]));
    const changed = new Map(changes.map(({ key, value }) => [key, value]));
    for (const entry of entries) {
        if (!changed.has(entry.key)) continue;
        const value = changed.get(entry.key);
        if (value === undefined) {
            replaceLines(parts, source, lineNumbers, entry, "");
        } else if (lastEntries.get(entry.key) === entry) {
            const line = writeLine(source, entry, value);
            replaceLines(parts, source, lineNumbers, entry, line);
        }
    }
    const added: string[] = [];
    for (const { key, value } of changes) {
        if (value !== undefined && !lastEntries.has(key)) {
            added.push(formatDotenvLine(key, value));
        }
    }

    let result = parts.join("");
    if (added.length > 0) {
        if (result !== "" && !/[\r\n]$/u.test(result)) result += lineEnding;
        result += added.map((line) => line + lineEnding).join("");
    }

    return text.startsWith("\uFEFF") ? `\uFEFF${result}` : result;
}

/** A function that gives the line, from 0, an offset is on. */
function createLineNumbers(source: string): (offset: number) => number {
    const starts = [0];
    for (
        let index = source.indexOf("\n");
        index !== -1;
        index = source.indexOf("\n", index + 1)
    ) {
        starts.push(index + 1);
    }

    return (offset) => {
        let low = 0;
        let high = starts.length - 1;
        while (low < high) {
            const middle = Math.ceil((low + high) / 2);
            if (starts[middle]! <= offset) low = middle;
            else high = middle - 1;
        }

        return low;
    };
}

/** The lines of an assignment with another value. */
function writeLine(
    source: string,
    entry: DotenvEntryType,
    value: string,
): string {
    const lineStart = source.lastIndexOf("\n", entry.keyStart) + 1;
    const before = source.slice(lineStart, entry.keyStart);
    const rest = source.slice(entry.valueEnd, entry.next).replace(/\n$/u, "");
    // A value that ends with `\` must not be closed by a quote further down.
    const avoided = new Set<string>();
    if (needsDotenvQuotes(value) && value.endsWith("\\")) {
        const after = source.slice(entry.valueEnd);
        for (const quote of ["'", '"', "`"]) {
            if (after.includes(quote)) avoided.add(quote);
        }
    }

    // After `KEY=` with nothing, a quote on a later line would be read as the
    // value.
    const isOpen =
        value === "" && /^\s*["'`]/u.test(source.slice(entry.valueEnd));
    const assignment = isOpen
        ? `${entry.key}=''`
        : formatDotenvLine(entry.key, value, avoided);

    return before + assignment + rest;
}

/**
 * Puts `line` in place of the lines of an assignment, and keeps the line
 * break of the last one. An empty `line` removes them.
 */
function replaceLines(
    parts: string[],
    source: string,
    lineNumbers: (offset: number) => number,
    entry: DotenvEntryType,
    line: string,
): void {
    const first = lineNumbers(entry.keyStart);
    const end =
        source.charAt(entry.next - 1) === "\n" ? entry.next - 1 : entry.next;
    const last = lineNumbers(end);
    for (let number = first; number <= last; number += 1) {
        parts[number * 2] = "";
        if (number < last) parts[number * 2 + 1] = "";
    }
    parts[first * 2] = line;
    if (line === "" && parts[last * 2 + 1] !== undefined) {
        parts[last * 2 + 1] = "";
    }
}

/** Whether `text` holds the current values with the changes and no other. */
function readsAs(
    text: string,
    current: Readonly<Record<string, string>>,
    changes: readonly ChangeType[],
): boolean {
    const expected = new Map(Object.entries(current));
    for (const { key, value } of changes) {
        if (value === undefined) expected.delete(key);
        else expected.set(key, value);
    }
    const read = Object.entries(readDotenv(text));

    return (
        read.length === expected.size &&
        read.every(([key, value]) => expected.get(key) === value)
    );
}
