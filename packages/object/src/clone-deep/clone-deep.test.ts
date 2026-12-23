import { describe, expect, it } from "vitest";
import { cloneDeep } from "./clone-deep.js";

class Box {
    value = 1;
}

describe("cloneDeep", () => {
    it("copies each supported kind", () => {
        const source = Object.freeze({
            list: Object.freeze([{ a: 1 }]),
            date: new Date(0),
            pattern: /a/g,
            map: new Map([[1, { b: 2 }]]),
            set: new Set([{ c: 3 }]),
            bytes: new Uint8Array([1, 2]),
        });
        const copy = cloneDeep(source);

        expect(copy).toEqual(source);
        for (const key of Object.keys(source) as (keyof typeof source)[]) {
            expect(copy[key]).not.toBe(source[key]);
        }

        expect(copy.map.get(1)).not.toBe(source.map.get(1));
    });

    it("takes other values by reference", () => {
        const source = {
            box: new Box(),
            run: () => 1,
            view: new DataView(new ArrayBuffer(1)),
        };
        const copy = cloneDeep(source);

        expect(copy.box).toBe(source.box);
        expect(copy.run).toBe(source.run);
        expect(copy.view).toBe(source.view);
        expect(cloneDeep(5)).toBe(5);
    });

    it("keeps cycles, shared values and a null prototype", () => {
        const shared = {};
        const source = Object.assign(Object.create(null) as object, {
            a: shared,
            b: shared,
        }) as Record<string, unknown>;
        source["self"] = source;
        const copy = cloneDeep(source);

        expect(copy["self"]).toBe(copy);
        expect(copy["a"]).toBe(copy["b"]);
        expect(Object.getPrototypeOf(copy)).toBeNull();
    });

    it("copies the bytes of a Node Buffer and keeps its class", () => {
        const buffer = Buffer.from("abc");
        const copy = cloneDeep(buffer);
        copy[0] = 90;

        expect(buffer.toString()).toBe("abc");
        expect(copy.toString()).toBe("Zbc");
        expect(Buffer.isBuffer(copy)).toBe(true);

        const floats = new Float64Array([1.5]);
        const copied = cloneDeep(floats);
        copied[0] = 2;

        expect(floats[0]).toBe(1.5);
    });
});
