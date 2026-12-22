import { describe, expect, it } from "vitest";
import { isTrainCase } from "./is-train-case.js";

describe("isTrainCase", () => {
    it("matches every example", () => {
        expect(isTrainCase("Xml-Http-Request")).toBe(true);
        expect(isTrainCase("foo-bar")).toBe(false);
        expect(isTrainCase("User-ID")).toBe(true);
    });

    it("accepts the train-case conversion", () => {
        expect(isTrainCase("Foo")).toBe(true);
        expect(isTrainCase("Vue3-App")).toBe(true);
        expect(isTrainCase("")).toBe(false);
    });

    it("handles emoji, combining marks, \\r\\n and lone surrogates", () => {
        expect(isTrainCase("👨‍👩‍👧")).toBe(true);
        expect(isTrainCase("e\u0301")).toBe(false);
        expect(isTrainCase("Foo\r\nBar")).toBe(false);
        expect(isTrainCase("\uD800A")).toBe(false);
        expect(isTrainCase("مرحبا")).toBe(true);
        expect(isTrainCase("你好")).toBe(true);
    });

    it("finishes a long hostile input quickly", () => {
        const hostile = "A-".repeat(50_000);
        const started = Date.now();
        expect(isTrainCase(hostile)).toBe(false);
        expect(Date.now() - started).toBeLessThan(2000);
    });
});
