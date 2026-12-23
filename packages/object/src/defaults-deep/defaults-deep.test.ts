import { describe, expect, expectTypeOf, it } from "vitest";
import { defaultsDeep } from "./defaults-deep.js";

describe("defaultsDeep", () => {
    it("fills nested values", () => {
        const object = Object.freeze({
            db: Object.freeze({ host: "a", port: undefined }),
            list: [1],
        });

        expect(
            defaultsDeep({
                object,
                defaults: { db: { host: "b", port: 5 }, list: [2, 3] },
            }),
        ).toEqual({ db: { host: "a", port: 5 }, list: [1] });
    });

    it("fills a class instance passed as the object", () => {
        class Settings {
            port = 80;
        }

        expect(
            defaultsDeep({ object: new Settings(), defaults: { host: "h" } }),
        ).toStrictEqual({ host: "h", port: 80 });
    });

    it("types the value of the object first at every level", () => {
        const result = defaultsDeep({
            object: { db: { port: "80" }, name: null } as {
                db?: { port: string; host?: string; tags?: number[] };
                name: string | null;
            },
            defaults: { db: { port: 80, host: "h", tags: ["a"] }, name: "x" },
        });

        expectTypeOf(result.name).toEqualTypeOf<string | null>();
        expectTypeOf(result.db.port).toEqualTypeOf<string | number>();
        expectTypeOf(result.db.host).toEqualTypeOf<string>();
        expectTypeOf(result.db.tags).toEqualTypeOf<number[] | string[]>();
    });
});
