import { describe, expect, it } from "vitest";
import * as jsonPackage from "./index.js";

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
    "```\n".repeat(25_000),
    "[a ".repeat(33_000),
    `["${"\\".repeat(hostileLength)}`,
    `[${"1".repeat(hostileLength)}x`,
    "{}".repeat(50_000),
    "/*".repeat(50_000),
    `[?${"(".repeat(hostileLength)}`,
    `${"..*".repeat(30_000)}`,
    `[1,${"...,".repeat(25_000)}`,
    `["a"${' + "a"'.repeat(16_000)}`,
    `{\\"${"\\".repeat(hostileLength)}`,
];

const functionNames = Object.entries(jsonPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            const call = (
                jsonPackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const text of hostileTexts) {
                const started = performance.now();
                expect(() => call(argumentFor(name, text))).not.toThrow();
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});

/** Builds a typed argument that carries `text` for `name`. */
function argumentFor(name: string, text: string): unknown {
    const value = { [text.slice(0, 50)]: text };
    if (name === "stringifyJson") return { value, sortKeys: true };
    if (name === "hashJson" || name === "toJsonValue") return { value };
    if (name === "queryJson") return { document: value, path: `$${text}` };
    if (name === "serializeTypedJson") return value;
    if (name === "parseJsonArrayStream") {
        return { source: new ReadableStream() };
    }
    if (name === "isJsonValue" || name === "canonicalizeJson") return value;
    if (name === "isValidJsonPatch") return [{ op: "remove", path: text }];
    if (name === "formatJsonPointer") return [text];
    if (name === "getJsonPointerValue") return { document: {}, pointer: text };
    if (name === "createJsonStream") return undefined;
    if (name === "applyJsonPatch") {
        return { document: {}, patch: [{ op: "remove", path: text }] };
    }
    if (name === "applyJsonMergePatch") return { document: {}, patch: value };
    if (name.startsWith("create")) return { before: {}, after: value };
    if (name === "parseNdjsonStream") return { source: new ReadableStream() };

    return text;
}

it("streams 100,000 characters in small chunks in time", () => {
    const text = JSON.stringify(
        Array.from({ length: 2000 }, (_, id) => ({ id, name: "a".repeat(30) })),
    );
    const stream = jsonPackage.createJsonStream();
    const started = performance.now();
    for (let index = 0; index < text.length; index += 20) {
        stream.push(text.slice(index, index + 20));
        stream.read();
    }

    expect(stream.read()?.complete).toBe(true);
    expect(performance.now() - started).toBeLessThan(timeLimitMs);
});
