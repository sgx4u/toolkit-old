/**
 * A finite integer, or `undefined` when `value` is not one.
 */
export function readInteger(value: number): number | undefined {
    if (!Number.isInteger(value)) {
        return undefined;
    }

    return value;
}

/**
 * A finite integer inside `[minimum, maximum]`, or `undefined` when it is not.
 */
export function readIntegerInRange({
    value,
    minimum,
    maximum,
}: {
    value: number;
    minimum: number;
    maximum: number;
}): number | undefined {
    const integerValue = readInteger(value);
    if (
        integerValue === undefined ||
        integerValue < minimum ||
        integerValue > maximum
    ) {
        return undefined;
    }

    return integerValue;
}
