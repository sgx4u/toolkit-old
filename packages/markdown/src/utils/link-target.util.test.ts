import { describe, expect, it } from "vitest";
import { createLinkTargetState, readLinkTarget } from "./link-target.util.js";

/** Reads the target that starts `text`. */
function read(text: string): ReturnType<typeof readLinkTarget> {
    return readLinkTarget(text, 0, createLinkTargetState(text));
}

describe("readLinkTarget", () => {
    it("reads the address and the title as written", () => {
        expect(read('(</a b> "x \\" y") end')).toEqual({
            address: "/a b",
            isAngled: true,
            start: 1,
            end: 7,
            title: 'x \\" y',
            next: 17,
        });
    });

    it.each([
        "(/a",
        "(a(b )",
        '(/a "t)',
        `(${"(".repeat(33)}${")".repeat(33)})`,
    ])("reads no target in %j", (text) => {
        expect(read(text)).toBeUndefined();
    });

    it("reads an earlier title after a later one is not closed", () => {
        const text = '(/a "t") (/b "u)';
        const state = createLinkTargetState(text);

        expect(readLinkTarget(text, 9, state)).toBeUndefined();
        expect(readLinkTarget(text, 0, state)?.title).toBe("t");
    });
});
