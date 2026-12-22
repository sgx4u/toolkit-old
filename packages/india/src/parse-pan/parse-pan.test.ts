import { describe, expect, it } from "vitest";
import { parsePan } from "./parse-pan.js";

describe("parsePan", () => {
    it.each([
        ["P", "individual"],
        ["C", "company"],
        ["H", "Hindu undivided family"],
        ["F", "firm"],
        ["A", "association of persons"],
        ["T", "trust"],
        ["B", "body of individuals"],
        ["L", "local authority"],
        ["J", "artificial juridical person"],
        ["G", "government"],
    ])("reads holder %s as %s", (letter, holderType) => {
        const pan = `ABC${letter}D1234F`;
        expect(parsePan(pan)).toEqual({ pan, holderType });
    });

    it("ignores case and surrounding spaces", () => {
        expect(parsePan(" abcpd1234f ")?.pan).toBe("ABCPD1234F");
    });

    it.each(["", "ABCDD1234F", "ABCPD12345", "ABCPD1234FX", "ABCPD 1234F"])(
        "rejects %j",
        (text) => {
            expect(parsePan(text)).toBeUndefined();
        },
    );
});
