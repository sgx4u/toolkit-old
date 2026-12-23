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

describe("parseChoice with real reply shapes", () => {
    const cities = ["London", "Paris", "Rome", "Oslo", "Bern"];
    const read = (text: string) =>
        parseChoice({ text, choices: cities })?.label;

    it.each([
        ["B", "B"],
        ["b", "B"],
        ["B.", "B"],
        ["(B)", "B"],
        ["[B]", "B"],
        ["**C**", "C"],
        ["Paris", "B"],
        ["paris.", "B"],
        ['"Paris"', "B"],
        ["B) Paris", "B"],
        ["B. Paris", "B"],
        ["B: Paris", "B"],
        ["(B) Paris", "B"],
        ["**B)** Paris", "B"],
        ["**B. Paris**", "B"],
        ["B) Paris, because it is the capital of France.", "B"],
        ["A) London", "A"],
        ["A. London is the capital of England.", "A"],
        ["Option D because it is the oldest.", "D"],
        ["option D", "D"],
        ["**Option B**", "B"],
        ["The correct answer is (B).", "B"],
        ["The correct answer is **B**.", "B"],
        ["The answer is B) Paris.", "B"],
        ["The answer is Paris.", "B"],
        ["The answer is: B", "B"],
        ["Answer: B", "B"],
        ["**Answer:** (B) Paris", "B"],
        ["**Answer: B**", "B"],
        ["Final answer: B", "B"],
        ["The correct option is B.", "B"],
        ["The best answer would be B.", "B"],
        ["I would choose B.", "B"],
        ["I'd pick option C.", "C"],
        ["I choose A because it fits.", "A"],
        ["The answer is A since it is older.", "A"],
        ["The answer is A, I think.", "A"],
        ["I am not sure, but the answer is B.", "B"],
        ["No, the answer is B.", "B"],
        ["Let me think. The city is in France.\n\nAnswer: B", "B"],
        ["The answer is B. A city on the Seine, it fits.", "B"],
        [
            "The answer is B. It is in the U.S.A. of Europe, e.g. near the sea.",
            "B",
        ],
        ["The answer is A. Yes, the answer is London.", "A"],
        ["B) Paris. London is too far north.", "B"],
        ["The answer is B. A is wrong because it is older.", "B"],
        ["**B**\n\nA and C are not capitals.", "B"],
        ["B\n\nRome is too far south.", "B"],
        ["The answer is B. London is too far north.", "B"],
        ["The answer is B, not A.", "B"],
        ["The answer is B. Option A is wrong.", "B"],
        ["The answer is B. I would not choose A.", "B"],
        ["Do not pick A. The answer is B.", "B"],
        ["Answer: B\n\nA is older and C is smaller.", "B"],
        ["**Answer:** (B) Paris\n\nLondon is not on the Seine.", "B"],
        ["Answer: B, but C would also work", "B"],
        ["B) Paris, not London", "B"],
        ["(B). Rome and Oslo are smaller.", "B"],
        ["B: Paris. London and Rome are wrong.", "B"],
        ["**B. Paris** because Rome is in Italy.", "B"],
        ["B) Paris\n\nA) is wrong, and so is C).", "B"],
        ["Option B: Paris. Option A is a trap.", "B"],
        ["Option B is correct. London is older.", "B"],
        ["**B** is the correct one. London is older.", "B"],
        ["I choose B. London is too far north.", "B"],
        ["Final answer: B (Paris). A was tempting.", "B"],
        ["The correct option is B; A and C are not.", "B"],
        ["The answer is Paris, and London is wrong.", "B"],
    ])("reads %j as %s", (text, label) => {
        expect(read(text)).toBe(label);
    });

    it.each([
        "The answer is A or B.",
        "The answer is A and C.",
        "Answer: A/B",
        "Answer: B or A",
        "The answer is B, C or D.",
        "A) or B)",
        "A. London or B. Paris",
        "The answer is Paris or London.",
        "I would not choose A.",
        "I wouldn't choose A.",
        "Never select B.",
        "Do not pick A, it is wrong.",
        "A) is wrong.",
        "Option A is incorrect.",
        "Option A is a trap; B is right.",
        "B) Paris. The answer is C.",
        "The answer is A matter of opinion.",
        "E.g. it depends.",
        "Either A or B could work.",
        "Both A and B.",
        "I cannot choose.",
        "I'm not sure the answer is B.",
        "The answer is B. Actually, London is right.",
        "B) Paris. No, wait, it is Rome.",
        "B) Paris. Answer: C",
        "The answer is B. The answer is C.",
        "The answer is not B. A is.",
        "The answer is A or B. C is wrong.",
        "B) Paris or C) Rome",
        "A) London\nB) Paris\nC) Rome",
        "A) London is wrong. B) Paris is right.",
        "The wrong answer is London; Paris is right.",
        "Some pick London, but it is Paris.",
        "If the answer is London, then Paris is wrong.",
    ])("gives undefined for %j", (text) => {
        expect(read(text)).toBeUndefined();
    });

    it.each([
        ["The answer is 4.5", ["4", "5"]],
        ["The answer is 1,000", ["1", "2"]],
        ["The answer is 3/4", ["3", "4"]],
        ["I choose 2.5 hours", ["2", "3"]],
        ["The answer is 4", ["3", "4"]],
        ["B) 4. The answer is 5.", ["5", "4"]],
    ])("does not pick a number by its text in %j", (text, options) => {
        expect(parseChoice({ text, choices: options })).toBeUndefined();
    });

    it("reads replies with numbers and words as choices", () => {
        const label = (text: string, choices: string[]) =>
            parseChoice({ text, choices })?.label;

        expect(
            label("The answer is C) 4, as 2 + 2 = 4.", ["2", "3", "4"]),
        ).toBe("C");
        expect(label("B) Vitamin C", ["Vitamin A", "Vitamin C", "Zinc"])).toBe(
            "B",
        );
        expect(label("A) Yes, there is no doubt.", ["Yes", "No"])).toBe("A");
        expect(label("The answer is York.", ["New York", "York"])).toBe("B");
        expect(label("The answer is New York.", ["New York", "York"])).toBe(
            "A",
        );
        expect(label("The answer is A dog.", ["A cat", "A dog"])).toBe("B");
    });
});
