import { describe, expect, it } from "vitest";
import { textWidth } from "./text-width.util.js";

describe("textWidth", () => {
    it.each<[string, number]>([
        ["", 0],
        ["T-001", 5],
        ["—", 1],
        ["✅ done", 7],
        ["⛔️ cancelled", 12],
        ["🟢 ready · **next**", 19],
        ["👩‍💻", 2],
        ["🇮🇳", 2],
        ["1️⃣", 2],
        ["é", 1],
        ["日本", 4],
        ["™", 1],
        ["™\uFE0F", 2],
    ])("measures %j as %i", (text, width) => {
        expect(textWidth(text)).toBe(width);
    });
});
