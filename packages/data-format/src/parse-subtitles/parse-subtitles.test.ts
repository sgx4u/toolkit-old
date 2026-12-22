import { describe, expect, it } from "vitest";
import { parseSubtitles } from "./parse-subtitles.js";

describe("parseSubtitles", () => {
    it("reads SRT with CRLF, a BOM, tags and several lines", () => {
        const text =
            '\uFEFF1\r\n00:00:01,000 --> 00:00:02,000\r\n<font color="red">One</font>\r\n{\\an8}a < b\r\n\r\n\r\n2\r\n10:00:00,001 --> 10:00:00,002\r\nTwo';

        expect(parseSubtitles(text)).toEqual([
            { start: 1000, end: 2000, text: "One\na < b", id: "1" },
            { start: 36_000_001, end: 36_000_002, text: "Two", id: "2" },
        ]);
    });

    it("reads WebVTT and skips its other blocks", () => {
        const text =
            "WEBVTT - talk\n\nSTYLE\n::cue { color: red }\n\nNOTE\n00:01.000 --> 00:02.000\n\nintro\n00:01.000 --> 00:02.000 line:0\n<v Ada>Tom &amp; &lt;Jerry&gt;\n\n00:03.000 --> 00:04.000\n<c></c>";

        expect(parseSubtitles(text)).toEqual([
            {
                start: 1000,
                end: 2000,
                text: "Tom & <Jerry>",
                id: "intro",
                settings: "line:0",
            },
        ]);
    });

    it("decodes quotes and reads <br> as a line break", () => {
        const text =
            "00:01.000 --> 00:02.000\nIt&#39;s &apos;a&apos;<br>&quot;b&quot;<BR />c<br/>&amp;#39;";

        expect(parseSubtitles(text)[0]!.text).toBe("It's 'a'\n\"b\"\nc\n&#39;");
    });

    it("reads the first cue after a blank line that holds spaces", () => {
        const text = "  \r\n1\r\n00:00:01,000 --> 00:00:02,000\r\nA";

        expect(parseSubtitles(text)).toEqual([
            { start: 1000, end: 2000, text: "A", id: "1" },
        ]);
    });

    it("gives nothing for other text", () => {
        expect(parseSubtitles("")).toEqual([]);
        expect(parseSubtitles("Hello\nworld")).toEqual([]);
    });
});
