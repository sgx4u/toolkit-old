import { describe, expect, it } from "vitest";
import type { JsonErrorType } from "../find-json-error/find-json-error.type.js";
import { parseJsonArrayStream } from "./parse-json-array-stream.js";

describe("parseJsonArrayStream", () => {
    /** Reads `text` in chunks of `size`, and returns the items and errors. */
    async function read(text: string, pointer?: string, size = 1000) {
        async function* source() {
            for (let index = 0; index < text.length; index += size) {
                yield text.slice(index, index + size);
            }
        }
        const items: unknown[] = [];
        const errors: JsonErrorType[] = [];
        for await (const item of parseJsonArrayStream({
            source: source(),
            ...(pointer === undefined ? {} : { pointer }),
            onInvalidJson: (error) => errors.push(error),
        })) {
            items.push(item);
        }

        return {
            items,
            messages: errors.map((error) => error.message),
            errors,
        };
    }

    const document = JSON.stringify({
        skip: { list: [9] },
        data: [{ list: [1, "a]", null, true, -2.5, [], { b: [{}] }] }],
    });

    it.each([1, 2, 7, 1000])(
        "yields the items of a nested array in chunks of %i",
        async (size) => {
            const result = await read(document, "/data/0/list", size);

            expect(result.items).toEqual([
                1,
                "a]",
                null,
                true,
                -2.5,
                [],
                { b: [{}] },
            ]);
            expect(result.messages).toEqual([]);
        },
    );

    it("reads the whole document by default, after a byte order mark", async () => {
        expect((await read('\ufeff [1, {"__proto__": 1}] ')).items).toEqual([
            1,
            {},
        ]);
        expect((await read("[]")).items).toEqual([]);
    });

    it("matches escaped keys and pointer escapes", async () => {
        const result = await read('{"a\\/b": {"\\u0063": [3]}}', "/a~1b/c", 2);

        expect(result.items).toEqual([3]);
    });

    it("yields the whole items of a cut-off text and reports it", async () => {
        const result = await read('[{"a":1},{"a":2', "", 3);

        expect(result.items).toEqual([{ a: 1 }]);
        expect(result.messages).toEqual([
            "Expected ',' or '}', but the text ends",
        ]);
    });

    it("reports where the text stops being JSON", async () => {
        const result = await read("[1,\n2 3]", "", 2);

        expect(result.items).toEqual([1, 2]);
        expect(result.errors).toEqual([
            { message: "Expected ',' or ']'", offset: 6, line: 2, column: 3 },
        ]);
    });

    it.each([1, 3, 4, 100])(
        "counts offsets across chunks of %i after a byte order mark",
        async (size) => {
            const result = await read("\ufeff[1,\n22,x]", "", size);

            expect(result.items).toEqual([1, 22]);
            expect(result.errors).toEqual([
                { message: "Expected a value", offset: 8, line: 2, column: 4 },
            ]);
        },
    );

    it.each([
        ['{"a": 1}', "/a"],
        ['{"a": 1}', ""],
        ["[[1]]", "/1"],
        ['{"a": {"b": []}}', "/b"],
    ])("reports no array in %s at %j", async (text, pointer) => {
        const result = await read(text, pointer);

        expect(result.items).toEqual([]);
        expect(result.messages).toEqual(["No array is at the pointer"]);
    });

    it("reports a pointer that is not one", async () => {
        expect((await read("[1]", "a")).messages).toEqual([
            "The pointer is not a JSON Pointer",
        ]);
    });

    it("stops at the end of the array and cancels the source", async () => {
        let isCancelled = false;
        const source = new ReadableStream<string>({
            start(controller) {
                controller.enqueue("[1] nonsense");
            },
            cancel() {
                isCancelled = true;
            },
        });
        const items = [];
        for await (const item of parseJsonArrayStream({ source })) {
            items.push(item);
        }

        expect(items).toEqual([1]);
        expect(isCancelled).toBe(true);
    });

    it("passes on the source's error and ignores a failing report", async () => {
        const source = new ReadableStream<string>({
            start(controller) {
                controller.error(new Error("lost"));
            },
        });
        await expect(parseJsonArrayStream({ source }).next()).rejects.toThrow(
            "lost",
        );

        const items = parseJsonArrayStream({
            source: new ReadableStream({
                start(controller) {
                    controller.enqueue("x");
                    controller.close();
                },
            }),
            onInvalidJson: () => {
                throw new Error("ignored");
            },
        });
        expect((await items.next()).done).toBe(true);
    });

    it("reads a long item in small chunks in time", async () => {
        const text = JSON.stringify([{ text: "a".repeat(200_000) }, 1]);
        const started = performance.now();
        const result = await read(text, "", 20);

        expect(result.items).toHaveLength(2);
        expect(performance.now() - started).toBeLessThan(2000);
    });
});

it("cancels the source when the pointer is bad", async () => {
    let isCancelled = false;
    const source = new ReadableStream<string>({
        cancel() {
            isCancelled = true;
        },
    });
    for await (const item of parseJsonArrayStream({
        source,
        pointer: "items",
    })) {
        void item;
    }

    expect(isCancelled).toBe(true);
});

it("ends the loop when an async report rejects", async () => {
    async function* source() {
        yield "[1, oops]";
    }

    const items = [];
    for await (const item of parseJsonArrayStream({
        source: source(),
        onInvalidJson: async () => {
            throw new Error("report");
        },
    })) {
        items.push(item);
    }

    expect(items).toEqual([1]);
});
