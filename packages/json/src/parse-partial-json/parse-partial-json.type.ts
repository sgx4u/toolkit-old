/** What `parsePartialJson` read. */
export type PartialJsonType = {
    /** The value as far as the text goes. */
    value: unknown;
    /** `true` when the value closed, so more text cannot change it. */
    complete: boolean;
};
