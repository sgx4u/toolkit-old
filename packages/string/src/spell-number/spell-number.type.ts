export type SpellNumberArgumentsType = {
    /** The whole number to write. A number must be a safe integer. */
    count: number | bigint;
    /**
     * When `true`, British `and` is written: `123` is
     * `"one hundred and twenty-three"`.
     *
     * @defaultValue false
     */
    britishAnd?: boolean;
};
