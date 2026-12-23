import type { JsonErrorType } from "../find-json-error/find-json-error.type.js";

/** The arguments of `parseJsonArrayStream`. */
export type ParseJsonArrayStreamArgumentsType = {
    /** Text chunks, such as a `fetch` body piped through `TextDecoderStream`. */
    source: AsyncIterable<string> | ReadableStream<string>;
    /**
     * The JSON Pointer of the array whose items are wanted, such as `/items`.
     *
     * @defaultValue "", the whole document
     */
    pointer?: string;
    /**
     * Called once when the items end early: the text is not JSON, it is cut off,
     * no array is at `pointer`, `pointer` is not a JSON Pointer (the place is
     * then offset 0), or an item nests too deep to parse.
     *
     * @defaultValue the loop just ends
     */
    onInvalidJson?: (error: JsonErrorType) => void;
};
