import type { ParseBytesArgumentsType } from "./parse-bytes.type.js";
import { multiplyDecimals } from "../utils/decimal.util.js";

/** A number, then `B`, `bytes`, `kB`, `KiB` and so on. */
const sizePattern = /^(\d+(?:\.\d+)?|\.\d+)\s*(?:([kmgtpe])(i?)b|b|bytes?)$/i;

/**
 * Reads a byte size as a number of bytes.
 *
 * The units are `B` or `byte`, `kB` to `EB` in steps of 1000, and `KiB` to
 * `EiB` in steps of 1024, in any letter case. Text without a unit, with a
 * negative number or with any other unit gives `undefined`.
 *
 * @example
 * parseBytes("1.5 MB") // 1500000
 * parseBytes("1 KiB") // 1024
 * parseBytes({ text: "4GB", binary: true }) // 4294967296
 * @see {@link formatBytes} Writes a number of bytes.
 */
export function parseBytes(
    input: string | ParseBytesArgumentsType,
): number | undefined {
    const { text, binary = false } =
        typeof input === "string" ? { text: input } : input;
    const match = sizePattern.exec(text.trim());
    if (match === null) return undefined;

    const [, amount = "", prefix = "", marker = ""] = match;
    const power =
        prefix === "" ? 0 : "kmgtpe".indexOf(prefix.toLowerCase()) + 1;
    const step = binary || marker !== "" ? 1024 : 1000;

    return multiplyDecimals(Number(amount), step ** power);
}
