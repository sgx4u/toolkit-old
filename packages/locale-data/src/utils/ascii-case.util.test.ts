import { describe, expect, it } from "vitest";
import { toAsciiUpperCase } from "./ascii-case.util.js";

describe("toAsciiUpperCase", () => {
    it("changes ASCII letters only", () => {
        expect(toAsciiUpperCase("us-ca1")).toBe("US-CA1");
        expect(toAsciiUpperCase("ſß")).toBe("ſß");
    });
});
