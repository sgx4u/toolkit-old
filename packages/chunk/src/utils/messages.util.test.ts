import { describe, expect, it } from "vitest";
import { canStartAtMessage, readMessageText } from "./messages.util.js";

describe("readMessageText", () => {
    it("reads a string content", () => {
        expect(readMessageText({ role: "user", content: "Hi" })).toBe("Hi");
    });

    it("adds the calls of a message to its string content", () => {
        const toolCalls = [{ id: "1", function: { arguments: "{}" } }];
        const functionCall = { name: "f", arguments: "{}" };

        expect(readMessageText({ content: "", tool_calls: toolCalls })).toBe(
            `\n${JSON.stringify(toolCalls)}`,
        );
        expect(
            readMessageText({
                content: "Hi",
                function_call: functionCall,
                tool_calls: null,
            }),
        ).toBe(`Hi\n${JSON.stringify(functionCall)}`);
    });

    it("counts the arguments and output text of Responses items", () => {
        const items = [
            { type: "function_call", arguments: "city" },
            { type: "function_call_output", output: "sunny" },
            { type: "message", content: [{ text: "warm" }] },
        ];

        expect(items.map(readMessageText).join()).toMatch(/city.*sunny.*warm/);
    });

    it("writes a message without one as JSON", () => {
        const message = { role: "assistant", content: null };

        expect(readMessageText(message)).toBe(JSON.stringify(message));
    });
});

describe("canStartAtMessage", () => {
    it("rejects only a tool result", () => {
        expect(canStartAtMessage({ role: "tool" })).toBe(false);
        expect(canStartAtMessage({ role: "user" })).toBe(true);
        expect(canStartAtMessage({})).toBe(true);
    });

    it("rejects a user message that holds a tool_result block", () => {
        const call = { role: "assistant", content: [{ type: "tool_use" }] };
        const result = { role: "user", content: [{ type: "tool_result" }] };
        const text = { role: "user", content: [{ type: "text" }] };

        expect(canStartAtMessage(call)).toBe(true);
        expect(canStartAtMessage(result)).toBe(false);
        expect(canStartAtMessage(text)).toBe(true);
    });

    it("rejects the item right after a reasoning item", () => {
        const items = [
            { type: "message" },
            { type: "reasoning" },
            { type: "function_call" },
            { type: "function_call_output" },
            { type: "reasoning" },
            { type: "message" },
        ];

        expect(
            items.map((item, index) => canStartAtMessage(item, index, items)),
        ).toEqual([true, true, false, false, true, false]);
    });

    it("rejects a call output item, and a call after another call", () => {
        const items = [
            { type: "function_call" },
            { type: "function_call" },
            { type: "function_call_output" },
            { type: "function_call_output" },
        ];

        expect(
            items.map((item, index) => canStartAtMessage(item, index, items)),
        ).toEqual([true, false, false, false]);
        expect(canStartAtMessage({ type: "custom_tool_call_output" })).toBe(
            false,
        );
    });

    it("rejects a function message and a Gemini function response", () => {
        const response = { name: "getWeather", response: { sky: "clear" } };

        expect(canStartAtMessage({ role: "function", content: "Sunny." })).toBe(
            false,
        );
        expect(
            canStartAtMessage({
                role: "user",
                parts: [{ functionResponse: response }],
            }),
        ).toBe(false);
        expect(
            canStartAtMessage({ role: "user", parts: [{ text: "Hello." }] }),
        ).toBe(true);
    });
});
