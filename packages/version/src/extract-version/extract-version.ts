import type { ExtractVersionArgumentsType } from "./extract-version.type.js";
import { readNumber, readPrerelease } from "../utils/version.util.js";

/**
 * Finds the first version in a text and gives it with three numeric parts, or
 * `undefined` when there is none.
 *
 * The call takes the text itself or one arguments object. A version starts at
 * the first digit of the text and has up to three numbers with dots between
 * them. A missing part is 0 and a fourth is dropped, so `release-2.1` gives
 * `2.1.0`. A single number counts: `v8` gives `8.0.0`. A part with a leading
 * zero, as in `24.04` or a date, or above the safe integer range gives
 * `undefined`; the text after it is not searched. With `includePrerelease`, the
 * identifiers after a `-` are kept up to the first one that is not valid, so
 * `tool-1.0.0-linux.tar.gz` keeps `linux.tar.gz`. Build data is never kept.
 * Nothing throws.
 *
 * It does what `coerce` of the npm package `semver` does, except that `coerce`
 * skips a number of more than 16 digits and searches on.
 *
 * @example
 * extractVersion("git version 2.45.1.windows.1") // "2.45.1"
 * extractVersion("app@2.1") // "2.1.0"
 * extractVersion({ text: "v3.0.0-rc.2", includePrerelease: true }) // "3.0.0-rc.2"
 * extractVersion("no digits here") // undefined
 * @see {@link parseVersion} Reads a text that is a version and nothing else.
 */
export function extractVersion(
    input: string | ExtractVersionArgumentsType,
): string | undefined {
    const { text, includePrerelease = false } =
        typeof input === "string" ? { text: input } : input;
    const match = /[0-9]+(?:\.[0-9]+){0,2}/.exec(text);
    if (match === null) return undefined;

    const numbers = match[0].split(".").map(readNumber);
    if (numbers.includes(undefined)) return undefined;

    const [major, minor = 0, patch = 0] = numbers;
    const suffix = includePrerelease
        ? readSuffix(text.slice(match.index + match[0].length))
        : "";

    return `${major}.${minor}.${patch}${suffix}`;
}

/** The pre-release at the start of `rest`, with its `-`, or an empty text. */
function readSuffix(rest: string): string {
    const match = /^-[0-9A-Za-z.-]*/.exec(rest);
    if (match === null) return "";

    const parts = match[0].slice(1).split(".");
    const end = parts.findIndex((part) => readPrerelease(part) === undefined);
    const kept = end === -1 ? parts : parts.slice(0, end);

    return kept.length === 0 ? "" : `-${kept.join(".")}`;
}
