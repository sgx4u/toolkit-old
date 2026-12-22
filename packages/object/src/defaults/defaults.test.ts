import { describe, expect, it } from "vitest";
import { defaults } from "./defaults.js";

describe("defaults", () => {
    it("fills missing and undefined keys", () => {
        const object = Object.freeze({ port: undefined, host: "a", on: false });

        expect(
            defaults({ object, defaults: { port: 80, host: "b", on: true } }),
        ).toEqual({ port: 80, host: "a", on: false });
    });
});
