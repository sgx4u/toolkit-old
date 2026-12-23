import { describe, expect, it } from "vitest";
import { chunkTranscript } from "./chunk-transcript.js";

const countWords = (text: string): number =>
    text.trim().split(/\s+/).filter(Boolean).length;

const srt = [
    "1",
    "00:00:00,000 --> 00:00:01,000",
    "Hello there.",
    "",
    "2",
    "00:00:01,000 --> 00:00:02,500",
    "Next cue.",
    "",
    "3",
    "00:00:02,500 --> 00:00:04,000",
    "Last cue here.",
].join("\n");

describe("chunkTranscript", () => {
    it("returns a transcript that fits as one chunk", () => {
        const chunks = chunkTranscript({
            transcript: srt,
            maxTokens: 20,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks).toHaveLength(1);
        expect(chunks[0]!.start).toBe(0);
        expect(chunks[0]!.end).toBe(4000);
        expect(chunks[0]!.text).toContain("Hello there.");
    });

    it("splits on cue boundaries", () => {
        const chunks = chunkTranscript({
            transcript: srt,
            maxTokens: 3,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks.map((chunk) => chunk.text)).toEqual([
            "Hello there.",
            "Next cue.",
            "Last cue here.",
        ]);
        expect(chunks[1]!.start).toBe(1000);
        expect(chunks[1]!.end).toBe(2500);
    });

    it("reads WebVTT speakers, tags, BOM, CRLF and NOTE blocks", () => {
        const transcript =
            "\uFEFFWEBVTT\r\n\r\nNOTE skip me\r\n\r\n00:00:00.000 --> 00:00:01.000 align:start\r\n<v Ada>Hello <b>there</b>\r\n\r\n00:00:01.000 --> 00:00:02.000\r\n<v Bob>Hi\r\n";
        const chunks = chunkTranscript({
            transcript,
            maxTokens: 20,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks).toHaveLength(1);
        expect(chunks[0]!.text).toBe("Hello there\nHi");
        expect(chunks[0]!.speakers).toEqual(["Ada", "Bob"]);
        expect(chunks[0]!.end).toBe(2000);
    });

    it("does not treat a Name prefix as a speaker", () => {
        const chunks = chunkTranscript({
            transcript:
                "1\n00:00:00,000 --> 00:00:01,000\nNote: this is not a speaker.\n",
            maxTokens: 20,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks[0]!.speakers).toEqual([]);
        expect(chunks[0]!.text).toBe("Note: this is not a speaker.");
    });

    it("repeats whole cues when overlapTokens allows it", () => {
        const chunks = chunkTranscript({
            transcript:
                "1\n00:00:00,000 --> 00:00:01,000\nOne two three.\n\n2\n00:00:01,000 --> 00:00:02,000\nFour.\n\n3\n00:00:02,000 --> 00:00:03,000\nFive six three.\n",
            maxTokens: 4,
            overlapTokens: 1,
            countTokens: countWords,
        });

        expect(chunks.map((chunk) => chunk.text)).toEqual([
            "One two three.\nFour.",
            "Four.\nFive six three.",
        ]);
        expect(chunks[1]!.start).toBe(1000);
    });

    it("splits a cue that does not fit and keeps its times", () => {
        const chunks = chunkTranscript({
            transcript:
                "1\n00:00:01,000 --> 00:00:05,000\nOne two three four five six.\n",
            maxTokens: 3,
            overlapTokens: 0,
            countTokens: countWords,
        });

        expect(chunks.length).toBeGreaterThan(1);
        for (const chunk of chunks) {
            expect(chunk.start).toBe(1000);
            expect(chunk.end).toBe(5000);
            expect(chunk.tokenCount).toBeLessThanOrEqual(3);
        }
    });

    it("returns [] for text with no cues", () => {
        expect(
            chunkTranscript({
                transcript: "WEBVTT\n\nNOTE nothing\n",
                maxTokens: 10,
            }),
        ).toEqual([]);
    });

    it("throws when one character of a long cue does not fit", () => {
        expect(() =>
            chunkTranscript({
                transcript:
                    "1\n00:00:00,000 --> 00:00:01,000\nHello there friend.\n",
                maxTokens: 1,
                overlapTokens: 0,
                countTokens: (text) => (text.length === 0 ? 0 : 2),
            }),
        ).toThrow(
            new RangeError(
                "chunkTranscript: maxTokens must be at least the token count of one character, received 1",
            ),
        );
    });

    it("throws a RangeError for a bad maxTokens", () => {
        expect(() =>
            chunkTranscript({ transcript: srt, maxTokens: 0 }),
        ).toThrow(
            new RangeError(
                "chunkTranscript: maxTokens must be a positive integer, received 0",
            ),
        );
    });

    it("keeps every cue text in order when there is no overlap", () => {
        const chunks = chunkTranscript({
            transcript: srt,
            maxTokens: 4,
            overlapTokens: 0,
            countTokens: countWords,
        });
        const joined = chunks.map((chunk) => chunk.text).join("\n");

        expect(joined).toContain("Hello there.");
        expect(joined).toContain("Next cue.");
        expect(joined).toContain("Last cue here.");
        for (const chunk of chunks) {
            expect(chunk.tokenCount).toBeLessThanOrEqual(4);
        }
    });

    it("keeps angle brackets that are not tags, and decodes character references once", () => {
        const [chunk] = chunkTranscript({
            transcript:
                "00:02.000 --> 00:03.000\n<v.loud Ann &amp; Bo>If a < b and <i>c</i> > d &amp;lt;</v>",
        });

        expect(chunk!.text).toBe("If a < b and c > d &lt;");
        expect(chunk!.speakers).toEqual(["Ann & Bo"]);
    });

    it("reads a cue whose separator line holds spaces", () => {
        const chunks = chunkTranscript({
            transcript:
                "1\n00:00:01,000 --> 00:00:02,000\none\n  \n2\n00:00:03,000 --> 00:00:04,000\ntwo",
        });

        expect(chunks).toMatchObject([
            { text: "one\ntwo", start: 1000, end: 4000 },
        ]);
    });

    it("reads a long unfinished voice tag in linear time", () => {
        const startedAt = performance.now();
        chunkTranscript({
            transcript: `00:01.000 --> 00:02.000\n<v${".a".repeat(50_000)}`,
            maxTokens: 1_000_000,
        });

        expect(performance.now() - startedAt).toBeLessThan(1000);
    });

    it("decodes quotes and apostrophes", () => {
        const [chunk] = chunkTranscript({
            transcript:
                "00:00.000 --> 00:01.000\n&quot;It&#39;s Ann&apos;s&quot;",
        });

        expect(chunk!.text).toBe("\"It's Ann's\"");
    });
});
