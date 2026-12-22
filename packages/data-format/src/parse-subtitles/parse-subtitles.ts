import type { SubtitleCueType } from "../types/subtitle-cue.type.js";

const timestampPattern =
    /^\s*(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})/;

/**
 * Reads the cues of SRT or WebVTT subtitle text.
 *
 * Times are in milliseconds. Hours may be missing, the milliseconds may use a
 * comma or a dot, lines may end with CRLF or CR, and a leading BOM is ignored.
 * Cues are separated by blank lines. The `WEBVTT` header and `NOTE`, `STYLE`
 * and `REGION` blocks are skipped, and so is a block without times or text.
 * Formatting tags such as `<i>`, `<v Name>` and `{\an8}` are removed, so
 * speaker names and styles are not kept, and `<br>` becomes a line break.
 * `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`, `&#39;`, `&nbsp;`, `&lrm;` and
 * `&rlm;` are decoded. Text that is not subtitles gives `[]`. Nothing throws.
 *
 * @returns The cues in the order of the text.
 * @example
 * parseSubtitles("1\n00:00:01,000 --> 00:00:02,500\n<i>Hello.</i>")
 * // [{ start: 1000, end: 2500, text: "Hello.", id: "1" }]
 * parseSubtitles("WEBVTT\n\n00:01.000 --> 00:02.000 align:start\nHi")
 * // [{ start: 1000, end: 2000, text: "Hi", settings: "align:start" }]
 * @see {@link formatSubtitles} Writes cues as SRT or WebVTT.
 */
export function parseSubtitles(text: string): SubtitleCueType[] {
    const cues: SubtitleCueType[] = [];
    const blocks = text
        .replace(/^\uFEFF/, "")
        .replaceAll(/\r\n?/g, "\n")
        .split(/\n(?:[ \t]*\n)+/);

    for (const block of blocks) {
        const cue = readCue(block.replace(/^(?:[ \t]*\n)+/, "").split("\n"));
        if (cue !== undefined) cues.push(cue);
    }

    return cues;
}

/** The cue of the lines of one block. */
function readCue(lines: readonly string[]): SubtitleCueType | undefined {
    if (/^(?:NOTE|STYLE|REGION)(?:\s|$)/.test(lines[0]!)) return undefined;

    // The line before the times, when there is one, is the cue's id.
    const timeLine = timestampPattern.test(lines[0]!) ? 0 : 1;
    const line = lines[timeLine] ?? "";
    const match = timestampPattern.exec(line);
    if (match === null) return undefined;

    const text = readCueText(lines.slice(timeLine + 1).join("\n"));
    if (text === "") return undefined;

    const cue: SubtitleCueType = {
        start: readTimestamp(match.slice(1, 5)),
        end: readTimestamp(match.slice(5, 9)),
        text,
    };
    const id = timeLine === 1 ? lines[0]!.trim() : "";
    const settings = line.slice(match[0].length).trim();
    if (id !== "") cue.id = id;
    if (settings !== "") cue.settings = settings;

    return cue;
}

/** Hours, minutes, seconds and milliseconds as milliseconds. */
function readTimestamp(parts: (string | undefined)[]): number {
    const [hours, minutes, seconds, milliseconds] = parts.map((part) =>
        Number(part ?? 0),
    ) as [number, number, number, number];

    return ((hours * 60 + minutes) * 60 + seconds) * 1000 + milliseconds;
}

/** The text of a cue without tags, with its character references decoded. */
function readCueText(payload: string): string {
    // Only the tags the two formats have are removed, so "a < b" keeps its text.
    return payload
        .replaceAll(/<br\s*\/?>/gi, "\n")
        .replaceAll(
            /<\/?(?:c|i|b|u|v|s|ruby|rt|lang|font)(?:[.\s][^<>]*)?>/gi,
            "",
        )
        .replaceAll(/<[\d:.]+>/g, "")
        .replaceAll(/\{\\[^{}]*\}/g, "")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&quot;", '"')
        .replaceAll("&apos;", "'")
        .replaceAll("&#39;", "'")
        .replaceAll("&nbsp;", " ")
        .replaceAll("&lrm;", "\u200E")
        .replaceAll("&rlm;", "\u200F")
        .replaceAll("&amp;", "&")
        .trim();
}
