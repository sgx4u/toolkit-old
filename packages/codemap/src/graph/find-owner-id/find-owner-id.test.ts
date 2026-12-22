import { describe, expect, it } from "vitest";
import { findOwnerId } from "./find-owner-id.js";

describe("findOwnerId", () => {
    it("finds the class of a member, and nothing for any other id", () => {
        const parents = new Map([["src/a.ts#Cart", "src/a.ts"]]);
        const find = (id: string): string | undefined =>
            findOwnerId(id, { parents });
        expect(find("src/a.ts#Cart.add")).toBe("src/a.ts#Cart");
        expect(find("src/a.ts#Cart")).toBeUndefined();
        expect(find("src/a.ts#Other.add")).toBeUndefined();
        expect(find("src/a.ts")).toBeUndefined();
    });
});
