import { describe, expect, it } from "vitest";
import { createUuidV7Factory } from "./create-uuid-v7-factory.js";

describe("createUuidV7Factory", () => {
    it("increases within one millisecond", () => {
        const createId = createUuidV7Factory({ now: () => 5000 });
        const ids = Array.from({ length: 1000 }, () => createId());

        expect([...ids].sort()).toEqual(ids);
        expect(new Set(ids).size).toBe(1000);
        for (const id of ids) {
            expect(id).toMatch(/^00000000-1388-7[0-9a-f]{3}-[89ab]/);
        }
    });

    it("keeps the order when the clock steps back", () => {
        let time = 2000;
        const createId = createUuidV7Factory({ now: () => time });
        const first = createId();
        time = 1000;
        const second = createId();

        expect(second > first).toBe(true);
        expect(second.slice(0, 13)).toBe(first.slice(0, 13));
    });

    it("moves the time ahead when the bits are full", () => {
        const createId = createUuidV7Factory({
            now: () => 1,
            random: (byteLength) => new Uint8Array(byteLength).fill(255),
        });

        expect(createId()).toBe("00000000-0001-7fff-bfff-ffffffffffff");
        expect(createId()).toBe("00000000-0002-7fff-bfff-ffffffffffff");
    });

    it("refuses a bad time", () => {
        const createId = createUuidV7Factory({ now: () => -1 });

        expect(createId).toThrow(RangeError);
    });

    it("works without options", () => {
        const createId = createUuidV7Factory();

        expect(createId() < createId()).toBe(true);
    });
});
