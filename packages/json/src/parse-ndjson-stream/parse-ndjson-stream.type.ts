/** The arguments of `parseNdjsonStream`. */
export type ParseNdjsonStreamArgumentsType = {
    /** Text chunks, such as a `fetch` body piped through `TextDecoderStream`. */
    source: AsyncIterable<string> | ReadableStream<string>;
    /**
     * Called for each line that is not JSON, with its 1-based number.
     *
     * @defaultValue the line is skipped
     */
    onInvalidLine?: (line: string, lineNumber: number) => void;
};
