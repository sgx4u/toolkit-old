import { readChunkOptions } from "../utils/chunk-options.util.js";
import { chunkTexts } from "../utils/segments.util.js";
import type {
    ChunkTranscriptArgumentsType,
    TranscriptChunkType,
} from "./chunk-transcript.type.js";

/** One subtitle cue after tags and settings are removed. */
type CueType = {
    start: number;
    end: number;
    text: string;
    speakers: string[];
};

const timestampPattern =
    /^\s*(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})/;

/**
 * Splits SRT or WebVTT subtitle text into chunks of at most `maxTokens`
 * tokens, on cue boundaries.
 *
 * A transcript that fits is one chunk. An empty transcript, or one with no
 * cues, gives `[]`. `start` and `end` are times in milliseconds. Cue settings
 * after the timestamps and inline tags are removed. `NOTE`, `STYLE` and
 * `REGION` blocks are skipped. Milliseconds may use a comma or a dot, lines
 * may end with CRLF, and a leading BOM is ignored. Speakers come from WebVTT
 * `<v Name>` tags. A `Name:` prefix is not read as a speaker.
 *
 * With `overlapTokens` above 0, a chunk starts by repeating whole cues from
 * the end of the chunk before it. A cue whose text alone counts more than
 * `maxTokens` is split as `chunkText` splits text, and a chunk that holds a
 * part of a cue has the times and speakers of that cue. The input is not
 * changed.
 *
 * @returns The chunks, in the order of the cues.
 * @throws {@link RangeError} When `maxTokens` is not a positive integer.
 * @throws {@link RangeError} When `overlapTokens` is not a non-negative integer below `maxTokens`.
 * @throws {@link RangeError} When one character of a cue alone counts more than `maxTokens`.
 * @throws {@link RangeError} The engine's own error, when `locale` is not a language tag it accepts and a cue has to be cut into sentences, words or characters.
 * @example
 * chunkTranscript({
 *     transcript: "1\n00:00:00,000 --> 00:00:01,000\nHello there.\n\n2\n00:00:01,000 --> 00:00:02,000\nNext cue.",
 *     maxTokens: 3,
 *     overlapTokens: 0,
 *     countTokens: (text) => text.trim().split(/\s+/).filter(Boolean).length,
 * })
 * // [{ text: "Hello there.", start: 0, end: 1000, tokenCount: 2, speakers: [] }, { text: "Next cue.", start: 1000, end: 2000, tokenCount: 2, speakers: [] }]
 * @see {@link chunkText} Splits a cue that does not fit, and plain text.
 * @see {@link chunkSegments} Splits segments you have already read, such as a transcript in another format.
 * @see {@link chunkTable} Splits tabular data into chunks.
 */
export function chunkTranscript(
    input: ChunkTranscriptArgumentsType,
): TranscriptChunkType[] {
    const options = readChunkOptions("chunkTranscript", input);
    const cues = parseCues(input.transcript);
    if (cues.length === 0) return [];

    return chunkTexts({
        texts: cues.map((cue) => cue.text),
        options,
        functionName: "chunkTranscript",
    }).map(({ text, tokenCount, first, last }) => {
        const chunkCues = cues.slice(first, last + 1);

        return {
            text,
            start: chunkCues[0]!.start,
            end: chunkCues.at(-1)!.end,
            tokenCount,
            speakers: [...new Set(chunkCues.flatMap((cue) => cue.speakers))],
        };
    });
}

/**
 * Reads the cues of SRT or WebVTT text. A block without a line of timestamps,
 * such as the `WEBVTT` header or a `NOTE`, `STYLE` or `REGION` block, and a
 * cue without text give nothing.
 */
function parseCues(transcript: string): CueType[] {
    const cues: CueType[] = [];
    const blocks = transcript
        .replace(/^\uFEFF/, "")
        .replaceAll(/\r\n?/g, "\n")
        .split(/\n(?:[ \t]*\n)+/);

    for (const block of blocks) {
        const lines = block.replace(/^\n+/, "").split("\n");
        if (/^(?:NOTE|STYLE|REGION)(?:\s|$)/.test(lines[0]!)) continue;
        // The line before the timestamps, when there is one, is the cue's id.
        const timeLine = timestampPattern.test(lines[0]!) ? 0 : 1;
        const match = timestampPattern.exec(lines[timeLine] ?? "");
        if (match === null) continue;

        const cue = readCueText(lines.slice(timeLine + 1).join("\n"));
        if (cue.text === "") continue;
        cues.push({
            start: readTimestamp(match.slice(1, 5)),
            end: readTimestamp(match.slice(5, 9)),
            ...cue,
        });
    }

    return cues;
}

/** Turns the hours, minutes, seconds and milliseconds of a timestamp into milliseconds. Hours may be missing. */
function readTimestamp(parts: (string | undefined)[]): number {
    const [hours, minutes, seconds, milliseconds] = parts.map((part) =>
        Number(part ?? 0),
    ) as [number, number, number, number];

    return ((hours * 60 + minutes) * 60 + seconds) * 1000 + milliseconds;
}

/** Reads the speakers of a cue's `<v>` tags, and its text without tags. */
function readCueText(payload: string): { text: string; speakers: string[] } {
    const speakers = [...payload.matchAll(/<v(?:\.[^\s<>]*)?\s([^<>]*)>/g)]
        .map((match) => decodeCharacters(match[1]!).trim())
        .filter((name) => name !== "");
    // Only the tags the two formats have are removed, so "a < b" keeps its text.
    const text = decodeCharacters(
        payload
            .replaceAll(
                /<\/?(?:c|i|b|u|v|s|ruby|rt|lang|font)(?:[.\s][^<>]*)?>/gi,
                "",
            )
            .replaceAll(/<[\d:.]+>/g, "")
            .replaceAll(/\{\\[^{}]*\}/g, ""),
    );

    return { text: text.trim(), speakers };
}

/** Decodes the character references that are common in subtitle text. */
function decodeCharacters(text: string): string {
    return text
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&nbsp;", " ")
        .replaceAll("&quot;", '"')
        .replaceAll("&apos;", "'")
        .replaceAll("&#39;", "'")
        .replaceAll("&lrm;", "\u200E")
        .replaceAll("&rlm;", "\u200F")
        .replaceAll("&amp;", "&");
}
