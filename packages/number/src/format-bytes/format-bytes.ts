import type { FormatBytesArgumentsType } from "./format-bytes.type.js";
import { roundNumber } from "../round-number/round-number.js";

/** Units in steps of 1000. */
const decimalUnits = ["B", "kB", "MB", "GB", "TB", "PB", "EB"];

/** Units in steps of 1024. */
const binaryUnits = ["B", "KiB", "MiB", "GiB", "TiB", "PiB", "EiB"];

/**
 * Writes a number of bytes with the unit that fits it.
 *
 * `Intl.NumberFormat` writes the number for the locale and has no way to pick
 * the unit, which this does. A size that rounds up to the next step moves to
 * the next unit. A size that is not finite, a malformed locale or a
 * `maximumFractionDigits` that is not a whole number from 0 to 20 gives
 * `undefined`.
 *
 * @example
 * formatBytes(1_500_000) // "1.5 MB"
 * formatBytes({ bytes: 1536, binary: true }) // "1.5 KiB"
 * formatBytes({ bytes: 1234, locale: "de" }) // "1,23 kB"
 * @see {@link parseBytes} Reads a size back.
 */
export function formatBytes(
    input: number | FormatBytesArgumentsType,
): string | undefined {
    const {
        bytes,
        binary = false,
        locale = "en",
        maximumFractionDigits = 2,
    } = typeof input === "number" ? { bytes: input } : input;
    if (
        !Number.isFinite(bytes) ||
        !Number.isInteger(maximumFractionDigits) ||
        maximumFractionDigits < 0 ||
        maximumFractionDigits > 20
    ) {
        return undefined;
    }

    const step = binary ? 1024 : 1000;
    const units = binary ? binaryUnits : decimalUnits;
    let size = bytes;
    let unit = 0;
    while (
        unit < units.length - 1 &&
        Math.abs(
            roundNumber({ value: size, precision: maximumFractionDigits }) ??
                size,
        ) >= step
    ) {
        size /= step;
        unit += 1;
    }

    try {
        const formatter = new Intl.NumberFormat(locale, {
            maximumFractionDigits,
        });

        return `${formatter.format(size)} ${units[unit] as string}`;
    } catch {
        return undefined;
    }
}
