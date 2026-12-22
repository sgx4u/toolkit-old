import { describe, expect, it } from "vitest";
import { canStartAtMessage, readMessageText } from "./messages.util.js";

describe("readMessageText", () => {
    it("reads a string content", () => {
        expect(readMessageText({ role: "user", content: "Hi" })).toBe("Hi");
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
});
