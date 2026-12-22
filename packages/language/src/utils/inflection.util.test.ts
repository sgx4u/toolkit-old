import { describe, expect, it } from "vitest";
import { englishArticle, pluralForm, singularForm } from "./inflection.util.js";

describe("pluralForm", () => {
    it("inflects regular and irregular nouns and keeps casing", () => {
        expect(pluralForm("city")).toBe("cities");
        expect(pluralForm("child")).toBe("children");
        expect(pluralForm("CAT")).toBe("CATS");
        expect(pluralForm("iPhone")).toBe("iPhones");
        expect(pluralForm("cacti")).toBe("cacti");
        expect(pluralForm("")).toBe("s");
    });
});

describe("singularForm", () => {
    it("reduces plurals and keeps singulars", () => {
        expect(singularForm("cities")).toBe("city");
        expect(singularForm("people")).toBe("person");
        expect(singularForm("bus")).toBe("bus");
        expect(singularForm("CATS")).toBe("CAT");
    });
});

describe("englishArticle", () => {
    it("follows pronunciation", () => {
        expect(englishArticle("apple")).toBe("an");
        expect(englishArticle("honour")).toBe("an");
        expect(englishArticle("unicorn")).toBe("a");
        expect(englishArticle("8")).toBe("an");
        expect(englishArticle("FBI")).toBe("an");
        expect(englishArticle("")).toBe("a");
    });
});
