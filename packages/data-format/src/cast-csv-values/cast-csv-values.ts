import type {
    CastCsvValuesArgumentsType,
    CsvCastValueType,
    CsvColumnTypeType,
} from "./cast-csv-values.type.js";

const datePattern =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;

/**
 * Turns the text cells of parsed records into numbers, booleans, `null` and
 * dates.
 *
 * The call takes the records or one arguments object. A column not named in
 * `columns` is `"auto"`, which changes a cell only when it clearly is a value:
 * - `""`, `"null"` and `"NULL"` give `null`.
 * - `true` and `false`, in lower, upper or title case, give booleans.
 * - A plain number such as `-12.5` gives a number. A leading zero (`007`), a
 *   `+`, an exponent, a space or more than 15 significant digits keep the
 *   text, so ids and phone numbers stay whole. The zeros at the end of a fraction are not
 *   kept: `5.00` gives `5`, and `1.10` gives `1.1`. Read a column of versions
 *   or product codes as `"text"` with `columns`.
 * - An ISO date, `2026-03-01`, gives a `Date` at midnight UTC. A date with a
 *   time needs `Z` or an offset.
 *
 * A column with a type takes more: `"number"` also reads `007`, `1e3` and
 * spaces around the number. `"boolean"` also reads `yes`, `no`, `1` and `0`
 * in any case. `"date"` also reads a time without an offset, as UTC. In such
 * a column an empty cell is `null`, and a cell that does not fit keeps its
 * text, so check the type of a value before you use it. A date that no
 * calendar has, such as `2026-02-30`, keeps its text. Nothing throws and no
 * input is mutated.
 *
 * @example
 * castCsvValues([{ id: "007", age: "36", isActive: "true", note: "" }])
 * // [{ id: "007", age: 36, isActive: true, note: null }]
 * castCsvValues({ records: [{ zip: "90210" }], columns: { zip: "text" } })
 * // [{ zip: "90210" }]
 * @see {@link parseCsv} Gives the records.
 */
export function castCsvValues(
    input: CastCsvValuesArgumentsType["records"] | CastCsvValuesArgumentsType,
): Record<string, CsvCastValueType>[] {
    const { records, columns = {} } =
        "records" in input ? input : { records: input };

    return records.map((record) =>
        Object.fromEntries(
            Object.entries(record).map(([name, text]) => [
                name,
                castCell(
                    text,
                    Object.hasOwn(columns, name) ? columns[name]! : "auto",
                ),
            ]),
        ),
    );
}

/** The value of one cell in a column of the given type. */
function castCell(text: string, type: CsvColumnTypeType): CsvCastValueType {
    if (type === "text") return text;
    if (type === "auto") return castAutomatically(text);
    if (text === "") return null;
    if (type === "number") return readNumber(text) ?? text;
    if (type === "boolean") return readBoolean(text) ?? text;

    return readDate(text, false) ?? text;
}

/** The value a cell clearly is, or its text. */
function castAutomatically(text: string): CsvCastValueType {
    if (text === "" || text === "null" || text === "NULL") return null;
    if (/^(?:true|True|TRUE)$/.test(text)) return true;
    if (/^(?:false|False|FALSE)$/.test(text)) return false;
    if (isPlainNumber(text)) return Number(text);

    return readDate(text, true) ?? text;
}

/** Whether the text is a number that nothing is lost from. */
function isPlainNumber(text: string): boolean {
    if (!/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(text)) return false;

    // A double holds 15 significant digits without change.
    return text.replace(/^-?(?:0\.0*)?/, "").replace(".", "").length <= 15;
}

/** The finite number a number column reads. */
function readNumber(text: string): number | undefined {
    const trimmed = text.trim();
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(trimmed)) {
        return undefined;
    }
    const value = Number(trimmed);

    return Number.isFinite(value) ? value : undefined;
}

/** The boolean a boolean column reads. */
function readBoolean(text: string): boolean | undefined {
    const word = text.trim().toLowerCase();
    if (word === "true" || word === "yes" || word === "1") return true;
    if (word === "false" || word === "no" || word === "0") return false;

    return undefined;
}

/**
 * The instant of an ISO date or date and time. With `needsOffset`, a time
 * without `Z` or an offset is not read.
 */
function readDate(text: string, needsOffset: boolean): Date | undefined {
    const match = datePattern.exec(text);
    if (match === null) return undefined;

    const [, year, month, day, hour, minute, second, fraction, offset] = match;
    if (needsOffset && hour !== undefined && offset === undefined) {
        return undefined;
    }
    const date = new Date(0);
    date.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
    // A day the month does not have moves the date into another month.
    if (
        date.getUTCMonth() !== Number(month) - 1 ||
        date.getUTCDate() !== Number(day)
    ) {
        return undefined;
    }
    const [hours, minutes, seconds] = [hour, minute, second].map((part) =>
        Number(part ?? 0),
    ) as [number, number, number];
    const shift = readOffsetMinutes(offset);
    if (hours > 23 || minutes > 59 || seconds > 59 || shift === undefined) {
        return undefined;
    }
    date.setUTCHours(
        hours,
        minutes - shift,
        seconds,
        Math.trunc(Number(fraction ?? 0) * 1000),
    );

    return date;
}

/** Minutes ahead of UTC, or `undefined` for an offset that cannot be. */
function readOffsetMinutes(offset: string | undefined): number | undefined {
    if (offset === undefined || offset === "Z") return 0;

    const hours = Number(offset.slice(1, 3));
    const minutes = Number(offset.slice(-2));
    if (hours > 23 || minutes > 59) return undefined;

    return (offset.startsWith("-") ? -1 : 1) * (hours * 60 + minutes);
}
