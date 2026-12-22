/** A count of at least 1; `Infinity` stays, and `NaN` is 1. */
export function toMaximum(value: number): number {
    return Math.max(1, Math.trunc(value) || 1);
}
