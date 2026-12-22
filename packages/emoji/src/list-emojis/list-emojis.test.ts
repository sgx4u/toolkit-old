import { describe, expect, it } from "vitest";
import { listEmojis } from "./list-emojis.js";

describe("listEmojis", () => {
    it("lists every emoji in Unicode order", () => {
        const list = listEmojis();
        expect(list[0]).toEqual({
            emoji: "😀",
            name: "grinning face",
            group: "Smileys & Emotion",
            shortcodes: ["grinning"],
            hasSkinTones: false,
        });
        expect([...new Set(list.map((item) => item.group))]).toEqual([
            "Smileys & Emotion",
            "People & Body",
            "Animals & Nature",
            "Food & Drink",
            "Travel & Places",
            "Activities",
            "Objects",
            "Symbols",
            "Flags",
        ]);
    });

    it("lists one group and marks skin tones", () => {
        const people = listEmojis({ group: "People & Body" });
        expect(people.every((item) => item.group === "People & Body")).toBe(
            true,
        );
        expect(people[0]).toMatchObject({ emoji: "👋", hasSkinTones: true });
    });

    it("gives a separate list on each call", () => {
        const first = listEmojis();
        first[0]!.shortcodes.push("x");
        first[0]!.name = "x";
        expect(listEmojis()[0]).toMatchObject({
            name: "grinning face",
            shortcodes: ["grinning"],
        });
    });
});
