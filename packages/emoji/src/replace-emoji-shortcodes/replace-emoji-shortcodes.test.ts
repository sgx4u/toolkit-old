import { describe, expect, it } from "vitest";
import { replaceEmojiShortcodes } from "./replace-emoji-shortcodes.js";

describe("replaceEmojiShortcodes", () => {
    it("replaces known codes and leaves unknown ones", () => {
        expect(replaceEmojiShortcodes("hello :smile:")).toBe("hello 😄");
        expect(replaceEmojiShortcodes(":not_a_code:")).toBe(":not_a_code:");
        expect(replaceEmojiShortcodes(":")).toBe(":");
        expect(replaceEmojiShortcodes("")).toBe("");
        expect(replaceEmojiShortcodes(":+1:")).toBe("👍");
    });

    it("finishes a long input quickly", () => {
        const started = Date.now();
        expect(replaceEmojiShortcodes(`${"a".repeat(100_000)}:smile:`)).toBe(
            `${"a".repeat(100_000)}😄`,
        );
        expect(Date.now() - started).toBeLessThan(3000);
    });
});
