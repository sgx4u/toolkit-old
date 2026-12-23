import { describe, expect, it } from "vitest";
import {
    escapePromptDelimiters,
    parseChoice,
    parseCitations,
    parseTaggedOutput,
    stripReasoningBlocks,
    wrapUntrustedText,
} from "./index.js";

/** Long texts that a slow pattern would hang on. */
const hostileTexts = [
    "<".repeat(100_000),
    "< ".repeat(100_000),
    "<think".repeat(20_000),
    "<think ".repeat(20_000),
    "</think>".repeat(20_000),
    "`".repeat(100_000),
    "[1".repeat(100_000),
    "answer ".repeat(20_000),
    `answer${" *".repeat(100_000)}`,
    " ".repeat(100_000),
    "*".repeat(100_000),
];

describe("hostile input", () => {
    it.each(hostileTexts.map((text) => [text.slice(0, 12), text]))(
        "reads %j quickly",
        (_, text) => {
            const started = Date.now();
            escapePromptDelimiters(text);
            wrapUntrustedText({ text });
            parseTaggedOutput({ text, tags: ["think"] });
            stripReasoningBlocks({ text });
            parseChoice({ text, choices: ["a", "b"] });
            parseCitations({ text, documents: [] });

            expect(Date.now() - started).toBeLessThan(5000);
        },
    );
});
