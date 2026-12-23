import { describe, expect, it } from "vitest";
import { isUpiAddress } from "./upi-address.util.js";

describe("isUpiAddress", () => {
    it("accepts a UPI ID", () => {
        expect(isUpiAddress("shop.one_2-3@okaxis")).toBe(true);
    });

    it.each(["", "shop", "a@okaxis", "user@gmail.com", " shop@okaxis"])(
        "rejects %j",
        (text) => {
            expect(isUpiAddress(text)).toBe(false);
        },
    );
});
