/** The value `amount` of the way from `start` to `end`. */
export function blend(start: number, end: number, amount: number): number {
    return amount === 1 ? end : start + (end - start) * amount;
}

/** `value`, or `undefined` when it is `NaN` or infinite. */
export function toFinite(value: number): number | undefined {
    return Number.isFinite(value) ? value : undefined;
}
