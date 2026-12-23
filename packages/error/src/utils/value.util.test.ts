import { describe, expect, it } from "vitest";
import { isErrorValue, readProperty } from "./value.util.js";

describe("value util", () => {
    it("knows an error and reads safely", () => {
        expect(isErrorValue(new TypeError("x"))).toBe(true);
        expect(isErrorValue({ message: "x" })).toBe(false);
        expect(readProperty(null, "code")).toBeUndefined();
        expect(readProperty({ code: 1 }, "code")).toBe(1);
    });
});
