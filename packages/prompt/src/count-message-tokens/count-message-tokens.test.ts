import { describe, expect, it } from "vitest";
import { countMessageTokens } from "./count-message-tokens.js";

const countCharacters = (text: string) => text.length;

describe("countMessageTokens", () => {
    it("counts every kind of part", () => {
        expect(
            countMessageTokens({
                countTokens: countCharacters,
                messageOverheadTokens: 0,
                countMediaTokens: () => 100,
                messages: [
                    { role: "user", content: "ab" },
                    {
                        role: "assistant",
                        content: [
                            {
                                type: "reasoning",
                                provider: "gemini",
                                text: "abc",
                            },
                            {
                                type: "toolCall",
                                id: "1",
                                name: "f",
                                arguments: {},
                            },
                            {
                                type: "toolCall",
                                id: "2",
                                name: "g",
                                arguments: "x",
                            },
                            {
                                type: "provider",
                                provider: "anthropic",
                                value: {},
                            },
                        ],
                    },
                    {
                        role: "user",
                        content: [{ type: "image", url: "u" }],
                    },
                ],
            }),
        ).toBe(2 + 3 + 4 + 3 + 2 + 100);
    });

    it("uses the estimate and an overhead of 4", () => {
        expect(
            countMessageTokens({
                messages: [{ role: "user", content: "abcdefgh" }],
            }),
        ).toBe(6);
        expect(
            countMessageTokens({
                messages: [
                    { role: "user", content: [{ type: "file", url: "u" }] },
                ],
            }),
        ).toBe(1604);
    });

    it("throws for a bad overhead", () => {
        expect(() =>
            countMessageTokens({ messages: [], messageOverheadTokens: -1 }),
        ).toThrow(
            "countMessageTokens: messageOverheadTokens must be a non-negative integer, received -1",
        );
    });
});
