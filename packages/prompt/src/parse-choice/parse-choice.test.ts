import { describe, expect, it } from "vitest";
import { parseChoice } from "./parse-choice.js";

const choices = ["Paris", "London", "New York"];
const pick = (text: string) => parseChoice({ text, choices })?.index;

describe("parseChoice", () => {
    it.each([
        ["B", 1],
        ["b.", 1],
        ["(C)", 2],
        ["**B**", 1],
        ["london", 1],
        ["New York.", 2],
        ["A. Paris", 0],
        ["B) London, because it is older.", 1],
        ["The answer is B.", 1],
        ["Answer: (C)", 2],
        ["**Answer:** A", 0],
        ["I would choose option B here.", 1],
        ["The answer is New York, I think.", 2],
        ["The answer is A. Yes, the answer is Paris.", 0],
    ])("reads %j", (text, index) => {
        expect(pick(text)).toBe(index);
    });

    it.each([
        "",
        "D",
        "Both Paris and London.",
        "A good question.",
        "The answer is not clear.",
        "The answer is A or rather the answer is B.",
        "It is not Paris.",
    ])("gives undefined for %j", (text) => {
        expect(pick(text)).toBeUndefined();
    });

    it("gives the whole result and nothing for too many choices", () => {
        expect(parseChoice({ text: "A", choices })).toEqual({
            index: 0,
            label: "A",
            choice: "Paris",
        });
        expect(
            parseChoice({
                text: "A",
                choices: Array.from({ length: 27 }, () => "x"),
            }),
        ).toBeUndefined();
    });
});
