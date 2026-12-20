import { describe, expect, it } from "vitest";
import { readLocale, readNumericDateFormat } from "./locale.util.js";

describe("readLocale", () => {
    it("returns an omitted locale as undefined and a usable tag as itself", () => {
        expect(readLocale({ locale: undefined })).toBeUndefined();
        expect(readLocale({ locale: "en-US" })).toBe("en-US");
        expect(readLocale({ locale: ["de", "en"] })).toEqual(["de", "en"]);
    });

    it("returns undefined for an unusable locale", () => {
        expect(readLocale({ locale: "not a locale" })).toBeUndefined();
        expect(readLocale({ locale: "" })).toBeUndefined();
        expect(readLocale({ locale: [] })).toBeUndefined();
    });
});

describe("readNumericDateFormat", () => {
    it("reads the parts of a usable locale", () => {
        const format = readNumericDateFormat("en-US");

        expect(format?.parts.some((part) => part.type === "year")).toBe(true);
    });

    it("returns undefined for an unusable locale", () => {
        expect(readNumericDateFormat("not a locale")).toBeUndefined();
    });
});
