import { describe, expect, expectTypeOf, it } from "vitest";
import { defaults } from "./defaults.js";

describe("defaults", () => {
    it("fills missing and undefined keys", () => {
        const object = Object.freeze({ port: undefined, host: "a", on: false });

        expect(
            defaults({ object, defaults: { port: 80, host: "b", on: true } }),
        ).toEqual({ port: 80, host: "a", on: false });
    });

    it("types the value of the object first", () => {
        const result = defaults({
            object: { port: "80", name: null, host: undefined } as {
                port: string;
                name: string | null;
                host: string | undefined;
                on?: boolean;
            },
            defaults: { port: 80, name: "x", host: 1, on: true, extra: 1 },
        });

        expectTypeOf(result.port).toEqualTypeOf<string>();
        expectTypeOf(result.name).toEqualTypeOf<string | null>();
        expectTypeOf(result.host).toEqualTypeOf<string | number>();
        expectTypeOf(result.on).toEqualTypeOf<boolean>();
        expectTypeOf(result.extra).toEqualTypeOf<number>();
    });
});
