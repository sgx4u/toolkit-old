import { describe, expect, it } from "vitest";
import { redactText } from "../redact-text/redact-text.js";
import { createRedactionStream } from "./create-redaction-stream.js";
import { restoreText } from "../restore-text/restore-text.js";

/** Writes the chunks through a stream and joins what comes out. */
async function run(
    stream: TransformStream<string, string>,
    chunks: string[],
): Promise<string> {
    const source = new ReadableStream<string>({
        start: (controller) => {
            for (const chunk of chunks) controller.enqueue(chunk);
            controller.close();
        },
    });
    let output = "";
    const sink = new WritableStream<string>({
        write: (chunk) => {
            output += chunk;
        },
    });
    await source.pipeThrough(stream).pipeTo(sink);

    return output;
}

/** Cuts text into chunks of one size. */
function cutInto(text: string, size: number): string[] {
    const chunks: string[] = [];
    for (let index = 0; index < text.length; index += size) {
        chunks.push(text.slice(index, index + size));
    }

    return chunks;
}

const filler = "plain words ".repeat(40);
const text = `${filler}mail jane@example.com card 4111 1111 1111 1111 ${filler}ring +91 98765 43210 ${filler}`;

describe("createRedactionStream", () => {
    it.each([1, 7, 100, 5000])(
        "gives the same result for chunks of %i",
        async (size) => {
            const { stream, vault } = createRedactionStream();
            const whole = redactText(text);
            expect(await run(stream, cutInto(text, size))).toBe(whole.text);
            expect(vault).toEqual(whole.vault);
        },
    );

    it("holds a private key block that is still open", async () => {
        const dashes = "-----";
        const block = `${dashes}BEGIN PRIVATE KEY${dashes}\n${"AAAA ".repeat(300)}\n${dashes}END PRIVATE KEY${dashes}`;
        const { stream } = createRedactionStream();
        expect(await run(stream, cutInto(`key: ${block} done`, 50))).toBe(
            "key: [SECRET_1] done",
        );
    });

    it("holds a long token and lets a longer one through", async () => {
        const long = `${"x".repeat(1000)} ${"y".repeat(20_000)} end`;
        const { stream } = createRedactionStream();
        expect(await run(stream, cutInto(long, 97))).toBe(long);
    });

    it("takes the options of redactText", async () => {
        const { stream } = createRedactionStream({
            replacement: "***",
            vault: {},
        });
        expect(await run(stream, ["a@b", ".co"])).toBe("***");
        expect(await run(createRedactionStream().stream, [""])).toBe("");
    });
});

describe("createRedactionStream, values with context", () => {
    it.each([1, 9, 300])(
        "finds URL passwords and header values in chunks of %i",
        async (size) => {
            const source = `${filler}postgres://admin:hunter2@db.example.com/app Authorization: Bearer abc ${filler}`;
            const { stream } = createRedactionStream();
            expect(await run(stream, cutInto(source, size))).toBe(
                redactText(source).text,
            );
        },
    );
});

describe("createRedactionStream, values that overlap", () => {
    it("writes what redactText writes, in any chunks", async () => {
        const text = `${"word ".repeat(80)}SSN 123-45-6789 4111 1111 1111 1111 ${"word ".repeat(80)}`;
        for (const size of [1, 7, 300]) {
            const { stream, vault } = createRedactionStream();
            const writer = stream.writable.getWriter();
            const read = new Response(
                stream.readable.pipeThrough(new TextEncoderStream()),
            ).text();
            for (let index = 0; index < text.length; index += size) {
                void writer.write(text.slice(index, index + size));
            }
            void writer.close();
            const written = await read;
            expect(written).toBe(redactText(text).text);
            expect(restoreText({ text: written, vault })).toBe(text);
        }
    });
});
