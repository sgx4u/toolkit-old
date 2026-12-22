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
});
