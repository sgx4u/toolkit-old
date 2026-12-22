/** One subtitle cue. */
export type SubtitleCueType = {
    /** When it shows, in milliseconds from the start. */
    start: number;
    /** When it hides, in milliseconds from the start. */
    end: number;
    /** Its words, one or more lines joined with `\n`. */
    text: string;
    /** The line above the times: a number in SRT, any name in WebVTT. */
    id?: string;
    /** WebVTT settings after the times, such as `"align:start line:0"`. */
    settings?: string;
};
