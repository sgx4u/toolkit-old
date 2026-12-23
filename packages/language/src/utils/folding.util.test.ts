import { describe, expect, it } from "vitest";
import { foldText } from "./folding.util.js";

describe("foldText", () => {
    it("composes accents and straightens the apostrophe", () => {
        expect(foldText("cafe\u0301")).toBe("caf\u00e9");
        expect(foldText("banana’s")).toBe("banana's");
        expect(foldText("plain")).toBe("plain");
    });
});
