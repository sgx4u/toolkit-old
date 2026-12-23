import { describe, expect, it } from "vitest";
import * as urlPackage from "./index.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * length takes far longer than this at 100,000 characters, so the limit tells that apart from a
 * linear call on a slow machine that also measures coverage.
 */
const timeLimitMs = 2000;
const hostileLength = 100_000;

const hostileTexts = [
    "a".repeat(hostileLength),
    "/".repeat(hostileLength),
    "\\".repeat(hostileLength),
    " ".repeat(hostileLength) + "a",
    "a" + "\u0001".repeat(hostileLength) + "a",
    "?" + "a=1&".repeat(hostileLength / 4),
    "a" + "[b]".repeat(hostileLength / 3) + "=1",
    "a" + "[".repeat(hostileLength) + "]",
    "%".repeat(hostileLength),
    "%C3%A9".repeat(hostileLength / 6),
    "../".repeat(hostileLength / 3),
    "a/".repeat(hostileLength / 2),
    "*".repeat(hostileLength),
    ":".repeat(hostileLength),
    "https://" + "a.".repeat(hostileLength / 2),
    "https://a.com/" + "?&".repeat(hostileLength / 2),
    "data:" + ";".repeat(hostileLength) + ",a",
    "data:;base64," + "A".repeat(hostileLength),
    "https://xn--" + "a".repeat(hostileLength),
    "https://" + "xn--bcher-kva.".repeat(hostileLength / 14),
];

/** Each export called with one hostile text in the place a caller puts it. */
const calls: Record<string, (text: string) => unknown> = {
    buildUrl: (text) =>
        urlPackage.buildUrl({ base: text, path: text, hash: text }),
    formatDataUrl: (text) =>
        urlPackage.formatDataUrl({ data: text, encoding: "percent" }),
    formatMailtoUrl: (text) =>
        urlPackage.formatMailtoUrl({ to: text, subject: text, body: text }),
    formatPathPattern: (text) =>
        urlPackage.formatPathPattern({
            pattern: "/*",
            parameters: { "*": text },
        }),
    formatQueryString: (text) =>
        urlPackage.formatQueryString({ query: { [text]: text } }),
    formatUrlForDisplay: (text) =>
        urlPackage.formatUrlForDisplay({ url: text, maximumLength: 20 }),
    getPathSegments: (text) => urlPackage.getPathSegments(text),
    getRegistrableDomain: (text) => urlPackage.getRegistrableDomain(text),
    isExternalUrl: (text) =>
        urlPackage.isExternalUrl({ url: text, origin: "https://a.com" }),
    isSafeUrlScheme: (text) => urlPackage.isSafeUrlScheme(text),
    joinUrl: (text) => urlPackage.joinUrl([text, text]),
    matchPathPattern: (text) =>
        urlPackage.matchPathPattern({ pattern: "/:a?/:b?/*", path: text }),
    matchesUrlPattern: (text) =>
        urlPackage.matchesUrlPattern({
            url: text,
            patterns: ["https://a.com/**/a/**/b*c"],
        }),
    normalizeUrl: (text) =>
        urlPackage.normalizeUrl({ url: text, trailingSlash: "remove" }),
    parseDataUrl: (text) => urlPackage.parseDataUrl(text),
    parseQueryString: (text) =>
        urlPackage.parseQueryString({
            text,
            nested: "bracket",
            arrayFormat: "comma",
            maximumKeys: Infinity,
            maximumDepth: Infinity,
        }),
    removeTrackingParameters: (text) =>
        urlPackage.removeTrackingParameters(text),
    sanitizeUrl: (text) => urlPackage.sanitizeUrl(text),
    setQueryParameters: (text) =>
        urlPackage.setQueryParameters({ url: text, parameters: { a: "1" } }),
    withProtocol: (text) => urlPackage.withProtocol(text),
};

const functionNames = Object.entries(urlPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it("has a call for every export", () => {
        expect(Object.keys(calls).sort()).toEqual(functionNames);
    });

    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            for (const text of hostileTexts) {
                const started = performance.now();
                try {
                    calls[name]!(text);
                } catch (error) {
                    expect(error).toBeInstanceOf(RangeError);
                }
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});
