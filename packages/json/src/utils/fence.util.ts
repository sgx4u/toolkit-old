/** The content of one fenced block, with the word after its opening fence. */
export type FencedBlockType = {
    language: string;
    content: string;
};

/**
 * Returns the fenced blocks of `text`. An opening fence starts a line, or has
 * only its language after it on the line, so backticks inside a JSON string open
 * nothing. A block ends at a fence that starts a line, or at the end of the text.
 */
export function listFencedBlocks(text: string): FencedBlockType[] {
    const blocks: FencedBlockType[] = [];
    const fence = /```(?:(?<=^[ \t]*```)|(?=[\w+-]*[ \t\r]*$))/gm;
    while (fence.exec(text)) {
        const word = /[\w+-]*/y;
        word.lastIndex = fence.lastIndex;
        const language = word.exec(text)![0].toLowerCase();
        const start = word.lastIndex;

        const closing = /\n[ \t]*```/g;
        closing.lastIndex = start;
        const close = closing.exec(text);
        blocks.push({
            language,
            // The line break before the closing fence ends a last number.
            content: text.slice(start, close ? close.index + 1 : text.length),
        });
        fence.lastIndex = close ? closing.lastIndex : text.length;
    }

    return blocks;
}
