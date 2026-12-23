import { describe, expect, it } from "vitest";
import { createUlidFactory } from "./create-ulid-factory.js";

const zeros = (byteLength: number): Uint8Array => new Uint8Array(byteLength);

describe("createUlidFactory", () => {
    it("adds one within a millisecond and when the clock steps back", () => {
        let time = 1469918176385;
        const createId = createUlidFactory({ now: () => time, random: zeros });

        expect(createId()).toBe("01ARYZ6S410000000000000000");
        expect(createId()).toBe("01ARYZ6S410000000000000001");
        time -= 100;
        expect(createId()).toBe("01ARYZ6S410000000000000002");
        time += 101;
        expect(createId()).toBe("01ARYZ6S420000000000000000");
    });

    it("throws when the random part is full", () => {
        const createId = createUlidFactory({
            now: () => 1,
            random: (byteLength) => new Uint8Array(byteLength).fill(255),
        });
        createId();

        expect(createId).toThrow(RangeError);
    });

    it("works without options", () => {
        const createId = createUlidFactory();

        expect(createId() < createId()).toBe(true);
    });
});
