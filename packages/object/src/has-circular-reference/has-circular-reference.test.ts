import { describe, expect, it } from "vitest";
import { hasCircularReference } from "./has-circular-reference.js";

describe("hasCircularReference", () => {
    it("finds a value inside itself", () => {
        const node: { self?: unknown } = {};
        node.self = node;
        const map = new Map<string, unknown>();
        map.set("list", [new Set([map])]);

        expect(hasCircularReference(node)).toBe(true);
        expect(hasCircularReference(map)).toBe(true);
    });

    it("allows a value that appears twice", () => {
        const shared = {};

        expect(hasCircularReference(Object.freeze([shared, shared]))).toBe(
            false,
        );
        expect(hasCircularReference(1)).toBe(false);
    });
});
