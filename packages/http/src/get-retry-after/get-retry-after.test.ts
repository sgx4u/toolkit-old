import { afterEach, describe, expect, it, vi } from "vitest";
import { getRetryAfter } from "./get-retry-after.js";

const date = "Sun, 06 Nov 1994 08:49:37 GMT";
const now = Date.UTC(1994, 10, 6, 8, 49, 0);

describe("getRetryAfter", () => {
    afterEach(() => vi.useRealTimers());

    it.each([
        ["120", 120_000],
        [" 0 ", 0],
        ["1.5", 1500],
    ])("reads %j seconds as %d ms", (value, expected) => {
        expect(getRetryAfter(value)).toBe(expected);
    });

    it("reads an HTTP date against now", () => {
        expect(getRetryAfter(Object.freeze({ value: date, now }))).toBe(37_000);
        expect(getRetryAfter({ value: date, now: now + 100_000 })).toBe(0);
    });

    it("uses the clock when now is left out", () => {
        vi.useFakeTimers({ now });
        expect(getRetryAfter(date)).toBe(37_000);
    });

    it.each(["", "soon", "-5", "1e3", "2026-01-01", "9".repeat(400)])(
        "gives undefined for %j",
        (value) => {
            expect(getRetryAfter(value)).toBeUndefined();
        },
    );

    it("gives undefined for a date with a NaN clock", () => {
        expect(getRetryAfter({ value: date, now: Number.NaN })).toBeUndefined();
    });
});
