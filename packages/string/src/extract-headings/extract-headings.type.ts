/** One ATX or setext heading of a Markdown document. */
export type MarkdownHeadingType = {
    /** Heading level, `1` through `6`. */
    level: number;
    /** The heading text with inline markup removed. */
    text: string;
    /** The GitHub anchor of `text`, unique in this document. */
    anchor: string;
};
