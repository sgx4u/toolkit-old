import { describe, expect, it } from "vitest";
import { stripReasoningBlocks } from "./strip-reasoning-blocks.js";

describe("stripReasoningBlocks", () => {
    it("removes closed, unclosed and headless blocks", () => {
        expect(
            stripReasoningBlocks({
                text: "<think>a</think>\n4<reasoning>b</reasoning>!",
            }),
        ).toBe("4!");
        expect(stripReasoningBlocks({ text: "4 <thinking>a" })).toBe("4 ");
        expect(stripReasoningBlocks({ text: "a\n</think>\n\n4" })).toBe("4");
    });

    it("leaves other text as it is", () => {
        expect(stripReasoningBlocks({ text: "  <b>4</b> " })).toBe(
            "  <b>4</b> ",
        );
        expect(stripReasoningBlocks({ text: "<x>1</x>2", tags: ["x"] })).toBe(
            "2",
        );
    });

    it("throws for a bad tag name", () => {
        expect(() => stripReasoningBlocks({ text: "", tags: ["<"] })).toThrow(
            RangeError,
        );
    });
});
