export type EvaluateExpressionArgumentsType = {
    /** The arithmetic as written, at most 1000 characters. */
    expression: string;
    /**
     * The value of each name the expression may use. A name is a letter or `_`,
     * then letters, digits or `_`, in the same letter case. Only the object's
     * own properties are read, and a value that is not finite cannot be used.
     *
     * @defaultValue `{}`
     */
    variables?: Readonly<Record<string, number>>;
};
