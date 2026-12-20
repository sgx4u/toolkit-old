import { describe, expect, it } from "vitest";
import { toAsciiUpperCase } from "./ascii-case.util.js";

describe("toAsciiUpperCase", () => {
    it("upper-cases ASCII letters and leaves other characters", () => {
        expect(toAsciiUpperCase("gb82")).toBe("GB82");
        expect(toAsciiUpperCase("ſk")).toBe("ſK");
        expect(toAsciiUpperCase("")).toBe("");
    });
});
