import type {
    ByteRangeType,
    ParseRangeHeaderArgumentsType,
} from "./parse-range-header.type.js";

/**
 * Returns the byte ranges a `Range` header asks for in a body of a known size.
 *
 * `undefined` means send the whole body with 200: no header, another unit, a
 * malformed range, or a `size` that is not a whole number of 0 or more. `[]`
 * means no range can be served, which is a 416 answer. Ends are included and
 * cut to the body. Ranges are sorted by `start`, and ranges that overlap or
 * touch are joined, so many copies of one range do not send the body many
 * times. Nothing throws.
 * Unlike `range-parser`, overlapping ranges are always joined.
 *
 * @example
 * parseRangeHeader({ header: "bytes=0-499", size: 1000 }) // [{ start: 0, end: 499 }]
 * parseRangeHeader({ header: "bytes=-200", size: 1000 }) // [{ start: 800, end: 999 }]
 * parseRangeHeader({ header: "bytes=2000-", size: 1000 }) // []
 * parseRangeHeader({ header: null, size: 1000 }) // undefined
 */
export function parseRangeHeader({
    header,
    size,
}: ParseRangeHeaderArgumentsType): ByteRangeType[] | undefined {
    const match = /^\s*bytes\s*=(.*)$/i.exec(header ?? "");
    if (match === null || !Number.isSafeInteger(size) || size < 0) {
        return undefined;
    }

    const specs = match[1]!.split(",").map((spec) => spec.trim());
    const ranges: ByteRangeType[] = [];
    let count = 0;
    for (const spec of specs) {
        if (spec === "") continue;
        const parts = /^(\d*)-(\d*)$/.exec(spec);
        if (parts === null) return undefined;
        const [, first = "", last = ""] = parts;
        if (first === "" && last === "") return undefined;
        if (first !== "" && last !== "" && Number(first) > Number(last)) {
            return undefined;
        }

        count += 1;
        const start =
            first === "" ? Math.max(0, size - Number(last)) : Number(first);
        const end =
            first === "" || last === ""
                ? size - 1
                : Math.min(Number(last), size - 1);
        if (start <= end) ranges.push({ start, end });
    }

    return count === 0 ? undefined : joinRanges(ranges);
}

/** Sorts the ranges and joins those that overlap or touch. */
function joinRanges(ranges: ByteRangeType[]): ByteRangeType[] {
    const joined: ByteRangeType[] = [];
    for (const range of ranges.sort(
        (first, second) => first.start - second.start,
    )) {
        const last = joined.at(-1);
        if (last !== undefined && range.start <= last.end + 1) {
            last.end = Math.max(last.end, range.end);
        } else {
            joined.push(range);
        }
    }

    return joined;
}
