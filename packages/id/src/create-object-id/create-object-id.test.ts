import { describe, expect, it } from "vitest";
import { vi } from "vitest";
import { createObjectId } from "./create-object-id.js";

const zeros = (byteLength: number): Uint8Array => new Uint8Array(byteLength);

describe("createObjectId", () => {
    it("writes the seconds, then the bytes of the source", () => {
        expect(
            createObjectId({ now: () => 1645557742999, random: zeros }),
        ).toBe("621537ee0000000000000000");
    });

    it("counts up, keeping the value of the process", () => {
        const ids = Array.from({ length: 600 }, () =>
            createObjectId({ now: () => 0 }),
        );

        expect([...ids].sort()).toEqual(ids);
        expect(new Set(ids.map((id) => id.slice(8, 18))).size).toBe(1);
        const counters = ids.map((id) => Number.parseInt(id.slice(18), 16));
        expect(counters[599]).toBe((counters[0]! + 599) % 2 ** 24);
    });

    it("starts the counter again without touching the process value", async () => {
        vi.resetModules();
        vi.spyOn(globalThis.crypto, "getRandomValues").mockImplementationOnce(
            (array) => {
                (array as Uint8Array).fill(255);

                return array;
            },
        );
        const fresh = await import("./create-object-id.js");
        const first = fresh.createObjectId({ now: () => 0 });

        expect(first).toBe("00000000ffffffffffffffff");
        expect(fresh.createObjectId({ now: () => 0 })).toBe(
            "00000000ffffffffff000000",
        );
        vi.restoreAllMocks();
    });

    it.each([-1, Number.NaN, 2 ** 32 * 1000])("refuses the time %s", (time) => {
        expect(() => createObjectId({ now: () => time })).toThrow(RangeError);
    });
});
