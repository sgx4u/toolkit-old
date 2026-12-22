import { describe, expect, it } from "vitest";
import { normalizeEmail } from "./normalize-email.js";

describe("normalizeEmail", () => {
    it.each([
        ["Jane.Doe+news@Gmail.com", "janedoe@gmail.com"],
        ["j.a.n.e@googlemail.com", "jane@gmail.com"],
        ["Jane.Doe+news@Outlook.com", "jane.doe@outlook.com"],
        ["jane+a+b@hotmail.co.uk", "jane@hotmail.co.uk"],
        ["jane.doe+a@fastmail.com", "jane.doe@fastmail.com"],
        ["jane.doe+a@icloud.com", "jane.doe@icloud.com"],
        ["jane_doe-x+tag@pm.me", "janedoex@proton.me"],
        ["Jane.Doe@protonmail.com", "janedoe@proton.me"],
        ["nickname-keyword@yahoo.com", "nickname@yahoo.com"],
        ["jane.doe+a@yahoo.com", "jane.doe+a@yahoo.com"],
        ["Jane.Doe-x+news@Company.com", "jane.doe-x+news@company.com"],
        ["jane-doe@yahoo.co.jp", "jane-doe@yahoo.co.jp"],
    ])("writes %s as %s", (text, expected) => {
        expect(normalizeEmail(text)).toBe(expected);
        expect(normalizeEmail(expected)).toBe(expected);
    });

    it("never writes an empty name", () => {
        expect(normalizeEmail("+news@gmail.com")).toBe("+news@gmail.com");
        expect(normalizeEmail("_@proton.me")).toBe("_@proton.me");
    });

    it.each(["", "not-an-email", "user@localhost"])(
        "gives undefined for %j",
        (text) => {
            expect(normalizeEmail(text)).toBeUndefined();
        },
    );
});
