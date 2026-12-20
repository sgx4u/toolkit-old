import { describe, expect, it } from "vitest";
import { isUuid } from "./is-uuid.js";

describe("isUuid", () => {
    it("matches every documented example", () => {
        expect(isUuid("00000000-0000-0000-0000-000000000000")).toBe(true);
        expect(isUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
        expect(
            isUuid({
                text: "550e8400-e29b-41d4-a716-446655440000",
                version: 4,
            }),
        ).toBe(true);
        expect(isUuid("{550e8400-e29b-41d4-a716-446655440000}")).toBe(false);
    });

    it("accepts nil, max and RFC variants", () => {
        expect(isUuid("ffffffff-ffff-ffff-ffff-ffffffffffff")).toBe(true);
        expect(
            isUuid({
                text: "00000000-0000-0000-0000-000000000000",
                version: "nil",
            }),
        ).toBe(true);
        expect(
            isUuid({
                text: "ffffffff-ffff-ffff-ffff-ffffffffffff",
                version: "max",
            }),
        ).toBe(true);
        expect(
            isUuid({
                text: "123e4567-e89b-42d3-a456-426614174000",
                version: "max",
            }),
        ).toBe(false);
        expect(isUuid("123e4567-e89b-42d3-8456-426614174000")).toBe(true);
        expect(isUuid("123e4567-e89b-42d3-9456-426614174000")).toBe(true);
        expect(isUuid("123e4567-e89b-42d3-b456-426614174000")).toBe(true);
        expect(isUuid("123e4567-e89b-42d3-c456-426614174000")).toBe(false);
        expect(isUuid("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")).toBe(false);
        expect(
            isUuid({
                text: "550e8400-e29b-41d4-a716-446655440000",
                version: 9 as never,
            }),
        ).toBe(false);
        expect(isUuid("550e8400-e29b-41d4-a716-44665544000g")).toBe(false);
        expect(
            isUuid({
                text: "123e4567-e89b-12d3-a456-426614174000",
                version: 4,
            }),
        ).toBe(false);
    });

    it("accepts a URN only when allowUrn is true", () => {
        expect(isUuid("urn:uuid:123e4567-e89b-42d3-a456-426614174000")).toBe(
            false,
        );
        expect(
            isUuid({
                text: "urn:uuid:123e4567-e89b-42d3-a456-426614174000",
                allowUrn: true,
            }),
        ).toBe(true);
        expect(
            isUuid({
                text: "URN:UUID:123e4567-e89b-42d3-a456-426614174000",
                allowUrn: true,
            }),
        ).toBe(true);
    });

    it("covers empty text, emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isUuid("")).toBe(false);
        expect(isUuid("👨‍👩‍👧")).toBe(false);
        expect(isUuid("e\u0301")).toBe(false);
        expect(isUuid("مرحبا")).toBe(false);
        expect(isUuid("你好")).toBe(false);
        expect(isUuid("550e8400-e29b-41d4-a716-446655440000\r\n")).toBe(false);
        expect(isUuid("\uD800")).toBe(false);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "550e8400-e29b-41d4-a716-446655440000",
            version: 4 as const,
            allowUrn: false,
        });
        expect(isUuid(input)).toBe(true);
        expect(input).toEqual({
            text: "550e8400-e29b-41d4-a716-446655440000",
            version: 4,
            allowUrn: false,
        });
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isUuid("a".repeat(100_000))).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
