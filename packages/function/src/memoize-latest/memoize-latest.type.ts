export type MemoizeLatestArgumentsType<
    This,
    Arguments extends unknown[],
    Result,
> = {
    /** The function whose last result is kept. */
    run: (this: This, ...arguments_: Arguments) => Result;
    /**
     * Says whether an argument is the same as the one in the same place in the
     * last call.
     *
     * @defaultValue `Object.is`
     */
    isEqual?: (previous: unknown, next: unknown) => boolean;
};
