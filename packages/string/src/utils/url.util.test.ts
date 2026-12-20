import { describe, expect, it } from "vitest";
import { matchesUrl, parseUrlText } from "./url.util.js";

describe("parseUrlText", () => {
    it("reads a URL and refuses text the parser rejects", () => {
        expect(parseUrlText("https://example.com")?.hostname).toBe(
            "example.com",
        );
        expect(parseUrlText("https://user:secret@example.com")?.username).toBe(
            "user",
        );
        expect(parseUrlText("not a url")).toBeUndefined();
        expect(parseUrlText("")).toBeUndefined();
    });

    it("returns undefined when the platform parser is missing or throws", () => {
        const host = globalThis as { URL?: unknown };
        const original = host.URL;
        try {
            host.URL = undefined;
            expect(parseUrlText("https://example.com")).toBeUndefined();

            host.URL = class {
                static canParse(): boolean {
                    throw new Error("refused");
                }
            };
            expect(parseUrlText("https://example.com")).toBeUndefined();

            host.URL = class {
                static canParse(): boolean {
                    return true;
                }

                constructor() {
                    throw new Error("refused");
                }
            };
            expect(parseUrlText("https://example.com")).toBeUndefined();
        } finally {
            host.URL = original;
        }
    });
});

describe("matchesUrl", () => {
    it("accepts a default http URL and rejects localhost", () => {
        expect(
            matchesUrl({
                text: "https://example.com/path",
                protocols: ["http", "https"],
                requireProtocol: true,
                requireTopLevelDomain: true,
                allowLocalhost: false,
                allowCredentials: false,
                allowIp: false,
            }),
        ).toBe(true);
        expect(
            matchesUrl({
                text: "https://localhost",
                protocols: ["http", "https"],
                requireProtocol: true,
                requireTopLevelDomain: true,
                allowLocalhost: false,
                allowCredentials: false,
                allowIp: false,
            }),
        ).toBe(false);
    });
});
