import { describe, expect, it } from "vitest";
import { pluralize } from "../pluralize/pluralize.js";
import { singularize } from "./singularize.js";

describe("singularize", () => {
    it("singularizes irregulars and regulars", () => {
        expect(singularize("cities")).toBe("city");
        expect(singularize("buses")).toBe("bus");
        expect(singularize("people")).toBe("person");
        expect(singularize("children")).toBe("child");
        expect(singularize("mice")).toBe("mouse");
        expect(singularize("geese")).toBe("goose");
        expect(singularize("women")).toBe("woman");
        expect(singularize("data")).toBe("datum");
        expect(singularize("indexes")).toBe("index");
        expect(singularize("octopuses")).toBe("octopus");
        expect(singularize("sheep")).toBe("sheep");
        expect(singularize("bus")).toBe("bus");
        expect(singularize("")).toBe("");
    });

    it("handles emoji, combining marks, CRLF and lone surrogates", () => {
        expect(singularize("👨‍👩‍👧")).toBe("👨‍👩‍👧");
        expect(singularize("e\u0301")).toBe("e\u0301");
        expect(singularize("مرحبا")).toBe("مرحبا");
        expect(singularize("你好")).toBe("你好");
        expect(singularize("a\r\nb")).toBe("a\r\nb");
        expect(singularize("\uD800")).toBe("\uD800");
    });

    it.each([
        { text: "mans", expected: "man" },
        { text: "persons", expected: "person" },
        { text: "wolfs", expected: "wolf" },
        { text: "CATS", expected: "CAT" },
        { text: "boxes", expected: "box" },
        { text: "churches", expected: "church" },
        { text: "days", expected: "day" },
        { text: "lies", expected: "lie" },
        { text: "knives", expected: "knife" },
        { text: "wolves", expected: "wolf" },
        { text: "analyses", expected: "analysis" },
        { text: "criteria", expected: "criterion" },
        { text: "quizzes", expected: "quiz" },
        { text: "wives", expected: "wife" },
        { text: "tennis", expected: "tennis" },
        { text: "houses", expected: "house" },
        { text: "movies", expected: "movie" },
        { text: "shoes", expected: "shoe" },
        { text: "uses", expected: "use" },
        { text: "status", expected: "status" },
        { text: "statuses", expected: "status" },
        { text: "viruses", expected: "virus" },
        { text: "menus", expected: "menu" },
        { text: "indices", expected: "index" },
        { text: "yes", expected: "yes" },
        { text: "iPhones", expected: "iPhone" },
        { text: "nuclei", expected: "nucleus" },
        { text: "cacti", expected: "cactus" },
        { text: "firemen", expected: "fireman" },
        { text: "caches", expected: "cache" },
        { text: "headaches", expected: "headache" },
        { text: "coaches", expected: "coach" },
    ])("singularizes $text as $expected", ({ text, expected }) => {
        expect(singularize(text)).toBe(expected);
    });

    it("finishes a 100,000 character hostile input quickly", () => {
        const text = `${"a".repeat(99_999)}s`;
        const started = Date.now();
        expect(singularize(text)).toBe("a".repeat(99_999));
        expect(Date.now() - started).toBeLessThan(3000);
    });

    it("keeps the e of nouns in -che, -oe, -sse, -xe and -ie", () => {
        for (const word of (
            "cloche douche ceviche pastiche cartouche gouache microfiche backhoe " +
            "mistletoe lacrosse bouillabaisse hoagie cabbie overuse"
        ).split(" ")) {
            expect(singularize(`${word}s`)).toBe(word);
            expect(pluralize(word)).toBe(`${word}s`);
        }
    });

    it("leaves a possessive as it is", () => {
        expect(singularize("McDonald's")).toBe("McDonald's");
        expect(singularize("child’s")).toBe("child’s");
        expect(singularize("the CHILD'S")).toBe("the CHILD'S");
    });
});

describe("singularize with common words", () => {
    it.each(
        (
            "crosses:cross couches:couch annexes:annex marches:march " +
            "pinches:pinch masses:mass mommies:mommy besties:bestie " +
            "onesies:onesie softies:softie porkpies:porkpie " +
            "cayuses:cayuse pekoes:pekoe nemeses:nemesis " +
            "metastases:metastasis mitoses:mitosis meioses:meiosis " +
            "stenoses:stenosis scolioses:scoliosis lordoses:lordosis " +
            "exegeses:exegesis catharses:catharsis apoptoses:apoptosis " +
            "ketoses:ketosis acidoses:acidosis phagocytoses:phagocytosis " +
            "halitoses:halitosis silicoses:silicosis " +
            "mononucleoses:mononucleosis amniocenteses:amniocentesis " +
            "anastomoses:anastomosis biases:bias cosmoses:cosmos " +
            "summonses:summons biogases:biogas clitorises:clitoris " +
            "bases:base doses:dose noses:nose roses:rose closes:close " +
            "purposes:purpose purchases:purchase spheres:sphere " +
            "gurus:guru jujus:juju impromptus:impromptu MCUs:MCU " +
            "TPUs:TPU IMUs:IMU OSes:OS psis:psi addenda:addendum " +
            "errata:erratum quanta:quantum symposia:symposium foci:focus " +
            "sheaves:sheaf testes:testis polyhedra:polyhedron " +
            "superheroes:superhero deliverymen:deliveryman"
        ).split(" "),
    )("reads %s", (pair) => {
        const [plural, singular] = pair.split(":") as [string, string];
        expect(singularize(plural)).toBe(singular);
    });
});
