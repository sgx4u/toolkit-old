import { describe, expect, it } from "vitest";
import { matchesEmail } from "./email.util.js";

const defaults = {
    allowDisplayName: false,
    requireTopLevelDomain: true,
    allowIpDomain: false,
    allowUtf8LocalPart: true,
    allowInternationalDomain: false,
};

describe("matchesEmail", () => {
    it("accepts a default address and rejects a missing top-level label", () => {
        expect(matchesEmail({ text: "ada@example.com", ...defaults })).toBe(
            true,
        );
        expect(matchesEmail({ text: "a@b", ...defaults })).toBe(false);
        expect(
            matchesEmail({
                text: "Ada <ada@example.com>",
                ...defaults,
                allowDisplayName: true,
            }),
        ).toBe(true);
    });
});
