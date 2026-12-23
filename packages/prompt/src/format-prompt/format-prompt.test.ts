import { describe, expect, it } from "vitest";
import { formatPrompt } from "./format-prompt.js";

describe("formatPrompt", () => {
    it("fills each placeholder", () => {
        expect(
            formatPrompt({
                template: "Hi {{name}}, {{ name }}! You are {{age}} ({{ok}}).",
                values: { name: "Ada", age: 36, ok: false },
            }),
        ).toBe("Hi Ada, Ada! You are 36 (false).");
    });

    it("never reads a filled value as a template", () => {
        expect(
            formatPrompt({
                template: "{{a}} {{b}}",
                values: { a: "{{b}}", b: "x" },
            }),
        ).toBe("{{b}} x");
    });

    it("throws for a missing, undefined or null value", () => {
        const template: string = "Hi {{name}}";
        for (const values of [{}, { name: undefined }, { name: null }]) {
            expect(() =>
                formatPrompt({ template, values: values as never }),
            ).toThrow(RangeError);
        }
        expect(() => formatPrompt({ template, values: {} })).toThrow(
            "formatPrompt: values.name must be given, received undefined",
        );
    });

    it("asks TypeScript for the names of a literal template", () => {
        expect(() =>
            formatPrompt({
                template: "{{name}} of {{ city }}",
                // @ts-expect-error the value of `city` is missing
                values: { name: "Ada" },
            }),
        ).toThrow(RangeError);
        expect(
            formatPrompt({
                template: "{{name}}",
                // @ts-expect-error `nmae` is not a placeholder
                values: { name: "Ada", nmae: "x" },
            }),
        ).toBe("Ada");
        expect(
            formatPrompt({ template: "{{{name}}} {x}", values: { name: "A" } }),
        ).toBe("{A} {x}");
        expect(formatPrompt({ template: "none", values: {} })).toBe("none");
    });

    it("accepts any names when the template is not a literal", () => {
        const template: string = "{{a}}";
        expect(formatPrompt({ template, values: { a: 1n, b: 2 } })).toBe("1");
    });
});
