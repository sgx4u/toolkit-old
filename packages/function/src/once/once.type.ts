/** A function that runs once, and can be made to run again. */
export type OnceType<This, Arguments extends unknown[], Result> = {
    /** Runs on the first call, and gives that result on every later call. */
    (this: This, ...arguments_: Arguments): Result;
    /** Forgets the result, so that the next call runs again. */
    reset: () => void;
};
