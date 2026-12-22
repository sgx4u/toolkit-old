import { describe, expect, it } from "vitest";
import { getPasswordStrength } from "./get-password-strength.js";

describe("getPasswordStrength", () => {
    it("knows common passwords", () => {
        expect(getPasswordStrength("password")).toEqual({
            score: 0,
            guessesLog10: 0,
            reasons: ["commonPassword"],
        });
        expect(getPasswordStrength("123456").score).toBe(0);
        expect(getPasswordStrength("qwerty").score).toBe(0);
        expect(getPasswordStrength("PASSWORD").guessesLog10).toBeCloseTo(
            Math.log10(2),
        );
    });

    it("scores empty text 0", () => {
        expect(getPasswordStrength("")).toEqual({
            score: 0,
            guessesLog10: 0,
            reasons: ["empty"],
        });
    });

    it.each([
        ["p@ssw0rd", ["commonPassword", "letterSwap"]],
        ["1l0veyou", ["commonPassword", "letterSwap"]],
        ["drowssap", ["commonPassword", "reversed"]],
        ["!@#$%^&*(", ["keyboardWalk"]],
        ["aaaaaaaa", ["repeat"]],
        ["iloveyouiloveyou", ["repeat", "commonPassword"]],
        ["abcdefgh", ["sequence"]],
        ["97531", ["sequence"]],
        ["1995", ["year"]],
        ["12/04/1987", ["date"]],
        ["1987-04-12", ["date"]],
        ["x7$kQ2!pLw", []],
    ])("names the reasons of %s", (text, reasons) => {
        expect(getPasswordStrength(text).reasons).toEqual(reasons);
    });

    // The numbers zxcvbn 4.4.2 gives, for passwords whose parts do not
    // depend on its word lists.
    it.each([
        ["qwER43@!", 7.96, 2],
        ["!@#$%^&*", 3.78, 1],
        ["aaaaaaaa", 1.99, 0],
        ["abcdefgh", 1.52, 0],
        ["zyxwv", 1.61, 0],
        ["19870412", 4.15, 1],
        ["12.4.87", 4.76, 1],
        ["040585", 4.18, 1],
        ["x7$kQ2!pLw", 10, 3],
    ])("agrees with zxcvbn on %s", (text, guessesLog10, score) => {
        const strength = getPasswordStrength(text);

        expect(Math.abs(strength.guessesLog10 - guessesLog10)).toBeLessThan(
            0.06,
        );
        expect(strength.score).toBe(score);
    });

    it("scores longer random text and passphrases higher", () => {
        expect(getPasswordStrength("correct horse battery staple").score).toBe(
            4,
        );
        expect(getPasswordStrength("x7$kQ2!pLwz").score).toBe(4);
    });

    it("counts each user input and each word of it as common", () => {
        const userInputs = ["Alice@Example.com"];

        expect(
            getPasswordStrength({ text: "alice1987", userInputs }).reasons,
        ).toEqual(["userInput", "year"]);
        expect(
            getPasswordStrength({ text: "alice@example.com", userInputs }),
        ).toEqual({ score: 0, guessesLog10: 0, reasons: ["userInput"] });
        expect(
            getPasswordStrength({ text: "elpmaxe", userInputs }).reasons,
        ).toEqual(["userInput", "reversed"]);
        expect(
            getPasswordStrength({ text: "alicealicealice", userInputs })
                .guessesLog10,
        ).toBeLessThan(getPasswordStrength("alicealicealice").guessesLog10);
    });

    it("reads only the first 100 characters", () => {
        const long = getPasswordStrength("a".repeat(150));

        expect(long.reasons).toEqual(["repeat", "truncated"]);
        expect(long.guessesLog10).toBe(
            getPasswordStrength("a".repeat(100)).guessesLog10,
        );
    });

    it("takes text outside ASCII", () => {
        expect(getPasswordStrength("\u03b1\u03b2\u03b3\u03b4").reasons).toEqual(
            ["sequence"],
        );
        expect(
            getPasswordStrength("\u{1f600}\u{1f601}").guessesLog10,
        ).toBeGreaterThan(0);
    });

    it("stays fast on the longest text it reads", () => {
        const started = performance.now();
        for (const part of ["ab1", "1901", "abcabd", "p@55"]) {
            getPasswordStrength(part.repeat(100));
        }

        expect(performance.now() - started).toBeLessThan(2000);
    });
});
