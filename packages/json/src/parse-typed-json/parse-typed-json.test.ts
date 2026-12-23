import { describe, expect, it } from "vitest";
import { serializeTypedJson } from "../serialize-typed-json/serialize-typed-json.js";
import { parseTypedJson } from "./parse-typed-json.js";

describe("parseTypedJson", () => {
    it.each([
        "",
        "{",
        "null",
        "1",
        "[1]",
        '{"at": 0}',
        '{"typedJson": []}',
        '{"typedJson": [1], "more": 1}',
        '{"typedJson": [["class"]]}',
        '{"typedJson": [["array", 5]]}',
        '{"typedJson": [["array", -1]]}',
        '{"typedJson": [["array", "length"]]}',
        '{"typedJson": [["map", 0]]}',
        '{"typedJson": [{"a": 0.5}]}',
        '{"typedJson": [["bigint", "0x10"]]}',
        '{"typedJson": [["number", "1"]]}',
        '{"typedJson": [["date", "0"]]}',
        '{"typedJson": [["url", "not a url"]]}',
        '{"typedJson": [["regexp", "(", ""]]}',
        '{"typedJson": [["regexp", "a", "zz"]]}',
        '{"typedJson": [["buffer", "a"]]}',
        '{"typedJson": [["typed", "constructor", []]]}',
        '{"typedJson": [["typed", "Uint8Array", ["1"]]]}',
        '{"typedJson": [["typed", "BigInt64Array", [1]]]}',
    ])("returns undefined for %j", (text) => {
        expect(parseTypedJson(text)).toBeUndefined();
    });

    it("refuses a huge BigInt and a huge pattern in time", () => {
        const digits = "9".repeat(5_000_000);
        const started = performance.now();

        expect(
            parseTypedJson(`{"typedJson":[["bigint","${digits}"]]}`),
        ).toBeUndefined();
        expect(
            parseTypedJson(`{"typedJson":[["regexp","${digits}",""]]}`),
        ).toBeUndefined();
        expect(performance.now() - started).toBeLessThan(2000);
    });

    it("never changes a prototype", () => {
        const value = parseTypedJson(
            '{"typedJson":[{"__proto__": 1, "constructor": 1}, {"polluted": 2}, true]}',
        ) as Record<string, unknown>;

        expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
        expect(({} as Record<string, unknown>)["polluted"]).toBeUndefined();
    });

    it("skips a byte order mark", () => {
        expect(parseTypedJson(`\ufeff${serializeTypedJson([1])}`)).toEqual([1]);
    });
});

it.each([
    '{"typedJson":[["typed","Uint8Array",[300,-1]]]}',
    '{"typedJson":[["typed","Int8Array",[1.5]]]}',
    '{"typedJson":[["typed","BigUint64Array",["-1"]]]}',
    '{"typedJson":[["buffer",[256]]]}',
])("refuses an item that the array cannot hold in %j", (text) => {
    expect(parseTypedJson(text)).toBeUndefined();
});

it("counts the digits of a BigInt without its sign", () => {
    for (const sign of ["", "-"]) {
        const read = (digits: number) =>
            parseTypedJson(
                `{"typedJson":[["bigint","${sign}${"9".repeat(digits)}"]]}`,
            );
        expect(typeof read(10_000)).toBe("bigint");
        expect(read(10_001)).toBeUndefined();
    }
});
