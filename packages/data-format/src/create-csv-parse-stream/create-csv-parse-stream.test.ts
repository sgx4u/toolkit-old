import { describe, expect, it } from "vitest";
import { parseCsv } from "../parse-csv/parse-csv.js";
import { createCsvParseStream } from "./create-csv-parse-stream.js";

/** Everything the stream gives for `chunks`. */
async function collect<Output>(
    chunks: string[],
    stream: TransformStream<string, Output>,
): Promise<Output[]> {
    const source = new ReadableStream<string>({
        start(controller) {
            for (const chunk of chunks) controller.enqueue(chunk);
            controller.close();
        },
    });
    const rows: Output[] = [];
    const reader = source.pipeThrough(stream).getReader();
    for (;;) {
        const step = await reader.read();
        if (step.done) return rows;
        rows.push(step.value);
    }
}

describe("createCsvParseStream", () => {
    const text = '\uFEFFname,note\r\nAda,"two\r\nlines, ""one"""\r\n\r\n😀,é';

    it("gives the rows of parseCsv for one character at a time", async () => {
        expect(
            await collect(["", ...text.split("")], createCsvParseStream()),
        ).toEqual(parseCsv(text));
    });

    it("gives the records of parseCsv", async () => {
        expect(
            await collect(
                [text.slice(0, 7), text.slice(7)],
                createCsvParseStream({ header: true }),
            ),
        ).toEqual(parseCsv({ text, header: true }));
    });

    it("reads another delimiter and empty input", async () => {
        expect(
            await collect(["a;b"], createCsvParseStream({ delimiter: ";" })),
        ).toEqual([["a", "b"]]);
        expect(await collect([], createCsvParseStream())).toEqual([]);
    });
});
