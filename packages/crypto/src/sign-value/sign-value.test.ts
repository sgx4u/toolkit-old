import { describe, expect, it } from "vitest";
import { signValue } from "./sign-value.js";

const secret = "a".repeat(32);

describe("signValue", () => {
    it("adds a signature to the value", async () => {
        expect(await signValue({ value: "user:42", secret })).toBe(
            "user:42.2HbdIXYlzMJr7LMBthrB9Blwj45MMmwNZogQiHq_BHk",
        );
    });

    it("rejects a short secret without printing it", async () => {
        await expect(
            signValue({ value: "a", secret: "hunter2" }),
        ).rejects.toThrow(
            new RangeError(
                "signValue: secret must be at least 32 bytes, received 7",
            ),
        );
    });
});
