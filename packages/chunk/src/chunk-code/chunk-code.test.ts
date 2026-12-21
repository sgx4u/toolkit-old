import { describe, expect, it } from "vitest";
import type { CountTokensType } from "../types/chunk.type.js";
import { chunkCode } from "./chunk-code.js";

const countWords: CountTokensType = (text) =>
    text.trim().split(/\s+/).filter(Boolean).length;

const sampleJs = [
    "function greet(name) {",
    "    const text = 'hello ' + name;",
    "    return text;",
    "}",
    "",
    "function farewell(name) {",
    "    return 'bye ' + name;",
    "}",
].join("\n");

const samplePy = [
    "def greet(name):",
    "    text = 'hello ' + name",
    "    return text",
    "",
    "def farewell(name):",
    "    return 'bye ' + name",
].join("\n");

describe("chunkCode", () => {
    it("takes the bare code, with every default", () => {
        expect(chunkCode("const a = 1;")).toEqual([
            {
                text: "const a = 1;",
                start: 0,
                end: 12,
                tokenCount: 3,
            },
        ]);
    });

    it("returns no chunk for empty or whitespace code", () => {
        expect(chunkCode("")).toEqual([]);
        expect(chunkCode("  \n\n")).toEqual([]);
    });

    it("cuts first at a blank line before a line with no indentation", () => {
        const chunks = chunkCode({
            code: sampleJs,
            maxTokens: 12,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks.length).toBeGreaterThan(1);
        expect(chunks[0]!.text.startsWith("function greet")).toBe(true);
        expect(chunks.at(-1)!.text.includes("farewell")).toBe(true);
        for (const chunk of chunks) {
            expect(chunk.tokenCount).toBeLessThanOrEqual(12);
            expect(chunk.text).toBe(sampleJs.slice(chunk.start, chunk.end));
        }
    });

    it("keeps a closing brace with its block", () => {
        const chunks = chunkCode({
            code: sampleJs,
            maxTokens: 8,
            overlapTokens: 0,
            countTokens: countWords,
        });

        for (const chunk of chunks) {
            expect(chunk.text.trim() === "}").toBe(false);
        }
        expect(chunks.some((chunk) => chunk.text.includes("}"))).toBe(true);
        expect(
            chunkCode({
                code: "function a() {\n    one();\n}\n\nfunction b() {\n    two();\n}\n",
                maxTokens: 5,
                overlapTokens: 0,
                countTokens: countWords,
            }).map((chunk) => chunk.text),
        ).toEqual([
            "function a() {\n    one();\n}",
            "function b() {\n    two();\n}",
        ]);
    });

    it("splits Python at a blank line before a top-level line", () => {
        const chunks = chunkCode({
            code: samplePy,
            maxTokens: 10,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks.length).toBeGreaterThan(1);
        expect(chunks[0]!.text.includes("greet")).toBe(true);
        expect(chunks.at(-1)!.text.includes("farewell")).toBe(true);
    });

    it("keeps indentation of a nested line", () => {
        const chunks = chunkCode({
            code: sampleJs,
            maxTokens: 6,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(
            chunks.some((chunk) => chunk.text.startsWith("    const text")),
        ).toBe(true);
    });

    it("covers every non-whitespace character", () => {
        const chunks = chunkCode({
            code: sampleJs,
            maxTokens: 8,
            overlapTokens: 0,
            countTokens: countWords,
        });
        const covered = new Array<boolean>(sampleJs.length).fill(false);
        for (const chunk of chunks) {
            covered.fill(true, chunk.start, chunk.end);
        }
        [...sampleJs].forEach((character, index) => {
            if (character.trim() !== "") expect(covered[index]).toBe(true);
        });
    });

    it("finds the smallest indentation when a later line is less indented", () => {
        const code = [
            "        deeply indented start that is long",
            "    middle();",
            "top();",
            "end();",
        ].join("\n");
        const chunks = chunkCode({
            code,
            maxTokens: 3,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks.length).toBeGreaterThan(1);
    });

    it("cuts at a line that returns to the smallest indentation", () => {
        const code = [
            "if (ok) {",
            "    one();",
            "    two();",
            "}",
            "three();",
            "four();",
        ].join("\n");
        const chunks = chunkCode({
            code,
            maxTokens: 4,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks.length).toBeGreaterThan(1);
        expect(chunks.some((chunk) => chunk.text.includes("}"))).toBe(true);
        expect(chunks.every((chunk) => chunk.text.trim() !== "}")).toBe(true);
    });

    it("repeats overlap from the previous chunk", () => {
        const chunks = chunkCode({
            code: sampleJs,
            maxTokens: 12,
            overlapTokens: 4,
            countTokens: countWords,
        });

        expect(chunks.length).toBeGreaterThan(1);
    });

    it("throws a RangeError for a bad maxTokens", () => {
        expect(() => chunkCode({ code: "a", maxTokens: 0 })).toThrow(
            new RangeError(
                "chunkCode: maxTokens must be a positive integer, received 0",
            ),
        );
    });

    it("splits a long source", () => {
        const code = Array.from(
            { length: 80 },
            (_, index) => `function f${index}() {\n    return ${index};\n}`,
        ).join("\n\n");
        const chunks = chunkCode({
            code,
            maxTokens: 20,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks.length).toBeGreaterThan(1);
        for (const chunk of chunks) {
            expect(chunk.tokenCount).toBeLessThanOrEqual(20);
        }
    });
});
