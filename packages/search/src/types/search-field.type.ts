/**
 * What one searched field of an item may hold.
 *
 * A number is searched as its digits. A list is searched value by value.
 * `null` and `undefined` hold nothing.
 */
export type SearchFieldValueType =
    string | number | readonly (string | number)[] | null | undefined;
