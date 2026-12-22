/**
 * Throws when a count is not a whole number of at least 1, or `Infinity`.
 *
 * @throws {@link RangeError} When it is not.
 */
export function assertCount({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: number;
}): void {
    if (value === Number.POSITIVE_INFINITY) return;
    if (Number.isInteger(value) && value >= 1) return;

    throw new RangeError(
        `${functionName}: ${name} must be a positive integer or Infinity, received ${value}`,
    );
}

/**
 * Throws when the length of a window is not above 0.
 *
 * @throws {@link RangeError} When it is not.
 */
export function assertInterval({
    functionName,
    value,
}: {
    functionName: string;
    value: number;
}): void {
    if (value > 0) return;

    throw new RangeError(
        `${functionName}: interval must be a number above 0, received ${value}`,
    );
}
