import { describe, expect, it } from "vitest";
import { findSubdivisionByName } from "./find-subdivision-by-name.js";

const find = (country: string, name: string) =>
    findSubdivisionByName({ country, name })?.code;

describe("findSubdivisionByName", () => {
    it("reads names without case and accents", () => {
        expect(find("US", "NEW YORK")).toBe("US-NY");
        expect(find("IN", "tamil nadu")).toBe("IN-TN");
        expect(find("IN", "Telangana")).toBe("IN-TS");
        expect(find("JP", "Tokyo")).toBe("JP-13");
        expect(find("CA", "Québec")).toBe("CA-QC");
    });

    it("reads names typed with plain letters", () => {
        expect(find("TR", "Adiyaman")).toBe("TR-02");
        expect(find("PL", "Lodz")).toBe("PL-10");
        expect(find("VN", "Dong Nai")).toBe("VN-39");
        expect(find("NO", "Trondelag")).toBe("NO-50");
    });

    it("reads the code too", () => {
        expect(find("US", " ca ")).toBe("US-CA");
        expect(find("USA", "us-ca")).toBe("US-CA");
        expect(find("JP", "13")).toBe("JP-13");
    });

    it("returns undefined for other text", () => {
        expect(find("US", "")).toBeUndefined();
        expect(find("US", "Ontario")).toBeUndefined();
        expect(find("ZZ", "California")).toBeUndefined();
    });
});
