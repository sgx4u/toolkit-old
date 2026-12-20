import { describe, expect, it } from "vitest";
import { isSnakeCase } from "./is-snake-case.js";

describe("isSnakeCase", () => {
    it("matches every example", () => {
        expect(isSnakeCase("foo_bar")).toBe(true);
        expect(isSnakeCase("fooBar")).toBe(false);
        expect(isSnakeCase("sha256")).toBe(true);
    });

    it("accepts the snake-case conversion", () => {
        expect(isSnakeCase("v_1_2")).toBe(true);
        expect(isSnakeCase("foo")).toBe(true);
        expect(isSnakeCase("user_id2")).toBe(true);
        expect(isSnakeCase("")).toBe(false);
    });

    it("handles emoji, combining marks, \\r\\n and lone surrogates", () => {
        expect(isSnakeCase("👨‍👩‍👧")).toBe(true);
        expect(isSnakeCase("e\u0301")).toBe(true);
        expect(isSnakeCase("foo\r\nbar")).toBe(false);
        expect(isSnakeCase("\uD800a")).toBe(false);
        expect(isSnakeCase("مرحبا")).toBe(true);
        expect(isSnakeCase("你好")).toBe(true);
    });

    it("finishes a long hostile input quickly", () => {
        const hostile = "a_".repeat(50_000);
        const started = Date.now();
        expect(isSnakeCase(hostile)).toBe(false);
        expect(Date.now() - started).toBeLessThan(2000);
    });
});
