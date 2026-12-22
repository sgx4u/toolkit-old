import { describe, expect, it } from "vitest";
import { isTextMimeType } from "./is-text-mime-type.js";

describe("isTextMimeType", () => {
    it.each([
        "text/csv",
        "application/json; charset=utf-8",
        "application/xml",
        "application/atom+xml",
        "application/javascript",
        "application/x-www-form-urlencoded",
    ])("gives true for %s", (mimeType) => {
        expect(isTextMimeType(mimeType)).toBe(true);
    });

    it.each(["", "text", "image/png", "application/octet-stream"])(
        "gives false for %o",
        (mimeType) => {
            expect(isTextMimeType(mimeType)).toBe(false);
        },
    );
});
