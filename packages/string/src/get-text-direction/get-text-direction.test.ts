import { describe, expect, it } from "vitest";
import { getTextDirection } from "./get-text-direction.js";

describe("getTextDirection", () => {
    it("uses the first strong character", () => {
        expect(getTextDirection("Hello")).toBe("ltr");
        expect(getTextDirection("مرحبا")).toBe("rtl");
        expect(getTextDirection("שלום")).toBe("rtl");
        expect(getTextDirection("123")).toBeUndefined();
        expect(getTextDirection("")).toBeUndefined();
        expect(getTextDirection("!Hello")).toBe("ltr");
    });

    it("skips an isolate when reading the first strong character", () => {
        expect(getTextDirection("\u2067שלום\u2069 Hello")).toBe("ltr");
    });

    it("can decide by majority", () => {
        expect(getTextDirection({ text: "abc אב", rule: "majority" })).toBe(
            "ltr",
        );
        expect(getTextDirection({ text: "a אבג", rule: "majority" })).toBe(
            "rtl",
        );
    });
});
