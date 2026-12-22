import { describe, expect, it } from "vitest";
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
});
