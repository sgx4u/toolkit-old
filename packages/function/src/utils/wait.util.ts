/** The longest delay a timer takes: a longer one would fire at once. */
const maximumTimerDelay = 2_147_483_647;

/**
 * Throws when a time in milliseconds is below its minimum or `NaN`.
 *
 * @throws {@link RangeError} When it is.
 * @example
 * assertWait({ functionName: "debounce", name: "wait", value: 200 }) // passes
 */
export function assertWait({
    functionName,
    name,
    value,
    minimum = 0,
}: {
    functionName: string;
    name: string;
    value: number;
    minimum?: number;
}): void {
    if (value >= minimum) return;

    throw new RangeError(
        `${functionName}: ${name} must be a number of at least ${minimum}, received ${value}`,
    );
}

/**
 * Cuts a delay to the longest one a timer takes.
 *
 * @example
 * toTimerDelay(Infinity) // 2147483647
 */
export function toTimerDelay(milliseconds: number): number {
    return Math.min(milliseconds, maximumTimerDelay);
}
