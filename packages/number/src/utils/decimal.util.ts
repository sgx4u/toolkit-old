/** A decimal number as `digits / 10 ** scale`. */
export type DecimalType = {
    digits: bigint;
    scale: number;
};

/**
 * Reads the shortest decimal text of `value`, so `0.1` is one tenth and not the
 * binary fraction nearest to it. A value that is not finite gives `undefined`.
 */
export function readDecimal(value: number): DecimalType | undefined {
    if (!Number.isFinite(value)) return undefined;

    const [mantissa = "", exponent = "0"] = String(value).split("e");
    const [whole = "", fraction = ""] = mantissa.split(".");

    return {
        digits: BigInt(`${whole}${fraction}`),
        scale: fraction.length - Number(exponent),
    };
}

/** The number nearest to a decimal, or `undefined` when it is too large. */
export function toNumber({ digits, scale }: DecimalType): number | undefined {
    const value = Number(`${digits}e${-scale}`);

    return Number.isFinite(value) ? value : undefined;
}

/** Two numbers as whole digits at one shared scale. */
export function alignDecimals(
    first: number,
    second: number,
): { first: bigint; second: bigint; scale: number } | undefined {
    const left = readDecimal(first);
    const right = readDecimal(second);
    if (left === undefined || right === undefined) return undefined;

    const scale = Math.max(left.scale, right.scale);

    return {
        first: left.digits * 10n ** BigInt(scale - left.scale),
        second: right.digits * 10n ** BigInt(scale - right.scale),
        scale,
    };
}

/** `first + second` in decimal. */
export function addDecimals(first: number, second: number): number | undefined {
    const aligned = alignDecimals(first, second);
    if (aligned === undefined) return undefined;

    return toNumber({
        digits: aligned.first + aligned.second,
        scale: aligned.scale,
    });
}

/** `first * second` in decimal, then divided by `10 ** shift`. */
export function multiplyDecimals(
    first: number,
    second: number,
    shift = 0,
): number | undefined {
    const left = readDecimal(first);
    const right = readDecimal(second);
    if (left === undefined || right === undefined) return undefined;

    return toNumber({
        digits: left.digits * right.digits,
        scale: left.scale + right.scale + shift,
    });
}

/** `first / second` in decimal, or `undefined` when `second` is 0. */
export function divideDecimals(
    first: number,
    second: number,
): number | undefined {
    const aligned = alignDecimals(first, second);
    if (aligned === undefined || aligned.second === 0n) return undefined;

    const negative = aligned.first < 0n !== aligned.second < 0n;
    const dividend = aligned.first < 0n ? -aligned.first : aligned.first;
    const divisor = aligned.second < 0n ? -aligned.second : aligned.second;
    // At least 20 quotient digits, more than a number holds.
    const places = Math.max(
        0,
        20 + String(divisor).length - String(dividend).length,
    );
    const scaled = dividend * 10n ** BigInt(places);
    // One more digit records a remainder, so the last rounding goes the right way.
    const quotient =
        (scaled / divisor) * 10n + (scaled % divisor === 0n ? 0n : 1n);

    return toNumber({
        digits: negative ? -quotient : quotient,
        scale: places + 1,
    });
}
