type NumberCheckType = {
    /** The public function that received the value. */
    functionName: string;
    /** The argument name, as the caller wrote it. */
    name: string;
    /** The value to check. */
    value: number;
};

/**
 * Checks that a count, size or step is a whole number of at least 1.
 *
 * @throws {@link RangeError} When `value` is not an integer of at least 1.
 */
export function assertPositiveInteger(check: NumberCheckType): void {
    if (!Number.isInteger(check.value) || check.value < 1) {
        throw numberError(check, "a positive integer");
    }
}

/**
 * Builds the error every number check throws, such as
 * `chunk: size must be a positive integer, received 0`.
 */
export function numberError(
    { functionName, name, value }: NumberCheckType,
    requirement: string,
): RangeError {
    return new RangeError(
        `${functionName}: ${name} must be ${requirement}, received ${value}`,
    );
}
