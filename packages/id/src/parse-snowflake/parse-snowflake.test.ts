import { describe, expect, it } from "vitest";
import { parseSnowflake } from "./parse-snowflake.js";

const epoch = 1420070400000;

describe("parseSnowflake", () => {
    it.each(["175928847299117063", 175928847299117063n])(
        "reads the Discord example from %s",
        (id) => {
            expect(parseSnowflake({ id, epoch })).toEqual({
                timestamp: new Date("2016-04-30T11:18:25.796Z"),
                workerId: 32,
                sequence: 7,
            });
        },
    );

    it.each([
        "",
        " 1",
        "-1",
        "0x10",
        "1.5",
        "18446744073709551616",
        "1".repeat(100_000),
        -1n,
    ])("gives undefined for %s", (id) => {
        expect(parseSnowflake({ id, epoch })).toBeUndefined();
    });

    it("gives undefined past the range of Date", () => {
        expect(
            parseSnowflake({
                id: 2n ** 64n - 1n,
                epoch: 8_640_000_000_000_000,
            }),
        ).toBeUndefined();
    });

    it("refuses a bad epoch", () => {
        expect(() => parseSnowflake({ id: "1", epoch: Number.NaN })).toThrow(
            RangeError,
        );
    });
});
