export type NegotiateLanguageArgumentsType = {
    /** An `Accept-Language` header. */
    header: string;
    /** Language tags the caller can serve, in preference order. */
    supported: readonly string[];
};
