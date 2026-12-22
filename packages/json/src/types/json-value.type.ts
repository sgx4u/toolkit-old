/** A value that JSON text can hold. */
export type JsonValueType =
    | string
    | number
    | boolean
    | null
    | JsonValueType[]
    | { [key: string]: JsonValueType };
