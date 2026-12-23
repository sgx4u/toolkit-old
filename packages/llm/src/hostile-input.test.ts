import { describe, expect, it } from "vitest";
import * as llmPackage from "./index.js";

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
];

const functionNames = Object.entries(llmPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        async (name) => {
            const call = (
                llmPackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const text of hostileTexts) {
                const started = performance.now();
                await run(call, argumentFor(name, text));
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});

/** Calls an export and reads its stream to the end, when it gives one. */
async function run(
    call: (...arguments_: unknown[]) => unknown,
    argument: unknown,
): Promise<void> {
    const result = call(argument);
    if (
        typeof result === "object" &&
        result !== null &&
        Symbol.asyncIterator in result
    ) {
        const parts: unknown[] = [];
        for await (const part of result as AsyncIterable<unknown>) {
            parts.push(part);
        }
        expect(parts.at(-1)).toMatchObject({ type: "finish" });
    } else {
        await result;
    }
}

/** Builds a typed argument that carries `text` for `name`. */
function argumentFor(name: string, text: string): unknown {
    const schema = {
        type: "string",
        pattern: text,
        properties: { [text]: { $ref: text, description: text } },
    };
    if (name === "readLlmStream" || name === "collectLlmStream") {
        const delta = {
            content: text,
            tool_calls: [{ index: 0, function: { arguments: text } }],
        };
        // Many small events, and one long one.
        const events = [
            ...Array.from({ length: 10_000 }, () => ({
                choices: [{ delta: { content: "a" } }],
            })),
            { choices: [{ delta, finish_reason: "stop" }] },
        ];
        return {
            source: events.map((event) => `data: ${JSON.stringify(event)}\n\n`),
            provider: "openai-chat",
        };
    }
    if (name === "parseLlmError") return text;
    if (name === "readLlmResponse") {
        const call = { function: { name: text, arguments: text } };
        const message = { content: text, tool_calls: [call] };
        return {
            response: { choices: [{ message }] },
            provider: "openai-chat",
        };
    }
    if (name === "restoreToolArguments") {
        return { schema, arguments: { [text]: null, list: [text] } };
    }
    if (name === "toToolSchema") return { schema, provider: "anthropic" };
    if (name === "toTool") {
        return { name: text, schema, provider: "openai" };
    }

    return {
        error: {
            details: [
                {
                    "@type": "type.googleapis.com/google.rpc.RetryInfo",
                    retryDelay: text,
                },
            ],
        },
    };
}
