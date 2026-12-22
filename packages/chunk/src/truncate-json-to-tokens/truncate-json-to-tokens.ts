import { estimateTokenCount } from "@sgx4u/token-toolkit";
import type { JsonValueType } from "../chunk-json/chunk-json.type.js";
import { assertMaxTokens } from "../utils/chunk-options.util.js";
import type {
    TruncateJsonToTokensArgumentsType,
    TruncateJsonToTokensResultType,
} from "./truncate-json-to-tokens.type.js";

/** How many characters of a string are worth one item of an array when both are cut. */
const charactersPerItem = 20;

/**
 * Shortens a JSON value to a token limit and returns valid JSON text.
 *
 * A value whose `JSON.stringify` text fits is returned as that text. The
 * value is read as `JSON.stringify` writes it, so a key whose value is
 * `undefined` is left out, as in `chunkJson`. Otherwise long strings are cut
 * and long arrays lose their later items, both together: one length limit
 * holds for every string and one for every array, and about 20 characters of a
 * string are kept for each item of an array. What is left of the limit then
 * goes to longer strings, and after that to more items. A cut string ends with
 * `… (N more characters)`, and a cut array ends with the item
 * `… (N more items)`; one that the note would not make shorter stays whole.
 * Every object key stays. The cut is the same for the same
 * value and limit. The input is not changed.
 *
 * @returns The JSON text, whether it was shortened, and its token count.
 * @throws {@link RangeError} When `maxTokens` is not a positive integer.
 * @throws {@link RangeError} When even the smallest form of the value does not fit.
 * @example
 * truncateJsonToTokens({
 *     value: {
 *         title: "Hello wonderful world of tokens",
 *         items: ["alpha passage", "beta passage", "gamma passage", "delta passage"],
 *     },
 *     maxTokens: 100,
 *     countTokens: (text) => text.length,
 * }).json
 * // '{"title":"Hello wonderful world of tokens","items":["alpha passage","… (3 more items)"]}'
 * @see {@link chunkJson} Splits a JSON value into valid JSON chunks.
 * @see {@link truncateTextToTokens} Shortens a plain text instead of JSON.
 */
export function truncateJsonToTokens({
    value,
    maxTokens,
    countTokens = estimateTokenCount,
}: TruncateJsonToTokensArgumentsType): TruncateJsonToTokensResultType {
    assertMaxTokens("truncateJsonToTokens", maxTokens);
    const parsed = JSON.parse(JSON.stringify(value)) as JsonValueType;
    const full = JSON.stringify(parsed);
    const fullCount = countTokens(full);
    if (fullCount <= maxTokens) {
        return { json: full, truncated: false, tokenCount: fullCount };
    }

    const write = (stringLimit: number, arrayLimit: number): string =>
        JSON.stringify(applyLimits(parsed, stringLimit, arrayLimit));
    const fits = (stringLimit: number, arrayLimit: number): boolean =>
        countTokens(write(stringLimit, arrayLimit)) <= maxTokens;
    const longest = findLongest(parsed);

    const shared = findFittingLimit({
        low: 0,
        high: Math.max(
            Math.ceil(longest.string / charactersPerItem),
            longest.array,
        ),
        fits: (limit) => fits(limit * charactersPerItem, limit),
    });
    if (shared === undefined) {
        throw new RangeError(
            `truncateJsonToTokens: maxTokens must be at least the token count of the smallest JSON form, received ${maxTokens}`,
        );
    }

    const stringLimit =
        findFittingLimit({
            low: shared * charactersPerItem,
            high: longest.string,
            fits: (limit) => fits(limit, shared),
        }) ?? shared * charactersPerItem;
    const arrayLimit =
        findFittingLimit({
            low: shared,
            high: longest.array,
            fits: (limit) => fits(stringLimit, limit),
        }) ?? shared;
    const json = write(stringLimit, arrayLimit);

    return { json, truncated: true, tokenCount: countTokens(json) };
}

/**
 * The largest integer in `[low, high]` for which `fits` is true, or
 * `undefined` when even `low` does not fit or is above `high`. `fits` is assumed to stay true
 * as the limit shrinks.
 */
function findFittingLimit({
    low,
    high,
    fits,
}: {
    low: number;
    high: number;
    fits: (limit: number) => boolean;
}): number | undefined {
    if (low > high || !fits(low)) return undefined;
    if (fits(high)) return high;

    let best = low;
    let left = low + 1;
    let right = high - 1;
    while (left <= right) {
        const middle = Math.floor((left + right) / 2);
        if (fits(middle)) {
            best = middle;
            left = middle + 1;
        } else {
            right = middle - 1;
        }
    }

    return best;
}

/** Rewrites strings and arrays that are over the given limits. */
function applyLimits(
    value: JsonValueType,
    stringLimit: number,
    arrayLimit: number,
): JsonValueType {
    if (typeof value === "string") return shortenString(value, stringLimit);
    if (Array.isArray(value)) {
        const items = value.map((item) =>
            applyLimits(item, stringLimit, arrayLimit),
        );

        return shortenArray(items, arrayLimit);
    }
    if (value !== null && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                applyLimits(item, stringLimit, arrayLimit),
            ]),
        );
    }

    return value;
}

/**
 * Keeps the first items of an array and says how many were left out. An array
 * that the note would not make shorter stays whole.
 */
function shortenArray(items: JsonValueType[], limit: number): JsonValueType[] {
    const omitted = items.length - limit;
    if (omitted <= 0) return items;
    const note = `… (${omitted} more ${omitted === 1 ? "item" : "items"})`;

    return JSON.stringify(items.slice(limit)).length >
        JSON.stringify([note]).length
        ? [...items.slice(0, limit), note]
        : items;
}

/**
 * Keeps the start of a string and says how many characters were left out. A
 * string that the note would not make shorter stays whole.
 */
function shortenString(text: string, limit: number): string {
    // Half of a surrogate pair is not a character.
    const kept = text.slice(0, limit).replace(/[\uD800-\uDBFF]$/, "");
    const omitted = text.length - kept.length;
    const shortened = `${kept}… (${omitted} more ${omitted === 1 ? "character" : "characters"})`;

    return shortened.length < text.length ? shortened : text;
}

/** The lengths of the longest string and of the longest array in a value. */
function findLongest(value: JsonValueType): { string: number; array: number } {
    if (typeof value === "string") return { string: value.length, array: 0 };
    const longest = {
        string: 0,
        array: Array.isArray(value) ? value.length : 0,
    };
    if (value === null || typeof value !== "object") return longest;

    for (const item of Object.values(value)) {
        const inner = findLongest(item);
        longest.string = Math.max(longest.string, inner.string);
        longest.array = Math.max(longest.array, inner.array);
    }

    return longest;
}
