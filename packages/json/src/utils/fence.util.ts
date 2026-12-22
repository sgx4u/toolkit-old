/** The content of one fenced block, with the word after its opening fence. */
export type FencedBlockType = {
    language: string;
    content: string;
};

/**
 * Returns the fenced blocks of `text`. A block ends at a fence that starts a
 * line, or at the end of the text.
 */
export function listFencedBlocks(text: string): FencedBlockType[] {
    const blocks: FencedBlockType[] = [];
    let open = text.indexOf("```");
    while (open >= 0) {
        const opening = /```([\w+-]*)/y;
        opening.lastIndex = open;
        const language = opening.exec(text)![1]!.toLowerCase();
        const start = opening.lastIndex;

        const closing = /\n[ \t]*```/g;
        closing.lastIndex = start;
        const close = closing.exec(text);
        blocks.push({
            language,
            content: text.slice(start, close?.index ?? text.length),
        });
        open = close ? text.indexOf("```", closing.lastIndex) : -1;
    }

    return blocks;
}
