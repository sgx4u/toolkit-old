import { describe, expect, it } from "vitest";
import * as redactPackage from "./index.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * length takes far longer than this at 100,000 characters, so the limit tells that apart from a
 * linear call on a slow machine that also measures coverage.
 */
const timeLimitMs = 2000;
const hostileLength = 100_000;

const hostileTexts = [
    "a".repeat(hostileLength),
    `${"a.".repeat(12_500)}${" ".repeat(12_500)}${"<".repeat(12_500)}${"@".repeat(12_500)}${"(".repeat(12_500)}${")".repeat(12_500)}`,
    "[".repeat(hostileLength),
    "{".repeat(hostileLength),
    "![ ".repeat(Math.floor(hostileLength / 3)),
    "[a](".repeat(25_000),
    "[](".repeat(Math.floor(hostileLength / 3)),
    "1".repeat(hostileLength),
    "1 ".repeat(hostileLength / 2),
    "+1 (".repeat(hostileLength / 4),
    "a@".repeat(hostileLength / 2),
    ":1.".repeat(Math.floor(hostileLength / 3)),
    "-----BEGIN ".repeat(Math.floor(hostileLength / 11)),
    "://a:".repeat(hostileLength / 5),
    "://a:/".repeat(Math.floor(hostileLength / 6)),
    "bearer ".repeat(Math.floor(hostileLength / 7)),
    "basic aaaa ".repeat(Math.floor(hostileLength / 11)),
    "AA00 ".repeat(hostileLength / 5),
    "00:".repeat(Math.floor(hostileLength / 3)),
    "?a=%41".repeat(Math.floor(hostileLength / 6)),
    "-ey".repeat(Math.floor(hostileLength / 3)),
    "ey-".repeat(Math.floor(hostileLength / 3)),
    "-M".repeat(hostileLength / 2),
];

/** Each export that does not take the bare text, called with it. */
const calls: Record<string, (text: string) => unknown> = {
    createRedactionStream: (text) =>
        drain(redactPackage.createRedactionStream().stream, text),
    createRestorationStream: (text) =>
        drain(redactPackage.createRestorationStream({ vault: {} }), text),
    redactObject: (text) =>
        redactPackage.redactObject({
            value: { note: text },
            phoneCountries: ["IN"],
        }),
    redactText: (text) =>
        redactPackage.redactText({ text, phoneCountries: ["IN"] }),
    restoreText: (text) => redactPackage.restoreText({ text, vault: {} }),
};

/** Writes the text through a stream in chunks and reads it to the end. */
async function drain(
    stream: TransformStream<string, string>,
    text: string,
): Promise<void> {
    const source = new ReadableStream<string>({
        start: (controller) => {
            for (let index = 0; index < text.length; index += 1000) {
                controller.enqueue(text.slice(index, index + 1000));
            }
            controller.close();
        },
    });
    await source.pipeThrough(stream).pipeTo(new WritableStream());
}

const functionNames = Object.entries(redactPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        async (name) => {
            const call =
                calls[name] ??
                (
                    redactPackage as unknown as Record<
                        string,
                        (text: string) => unknown
                    >
                )[name]!;

            for (const text of hostileTexts) {
                const started = performance.now();
                await call(text);
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
        60_000,
    );
});
