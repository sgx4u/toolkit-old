import { assertTagNames, createTagScanner } from "../utils/tag-scanner.util.js";
import type { StripReasoningBlocksArgumentsType } from "./strip-reasoning-blocks.type.js";

/**
 * Removes the thinking blocks of a model's reply before it is shown.
 *
 * Each named block is removed with its tags, and a block that is never closed
 * is removed to the end. Some servers put the opening tag in the prompt, so a
 * reply that has a closing tag before any opening one loses everything up to
 * it. When something is removed, the white space at the start of the result is
 * removed too; otherwise the text comes back as it is. Tags are read as
 * `parseTaggedOutput` reads them, so an opening tag of more than 500
 * characters is not read.
 *
 * @throws {@link RangeError} When a name in `tags` is not a tag name.
 * @example
 * stripReasoningBlocks({ text: "<think>2+2</think>\n4" }) // "4"
 * stripReasoningBlocks({ text: "2+2</think>4" }) // "4"
 * @see {@link createTaggedOutputStream} Hides the blocks while a reply streams.
 */
export function stripReasoningBlocks({
    text,
    tags = ["think", "thinking", "reasoning"],
}: StripReasoningBlocksArgumentsType): string {
    assertTagNames("stripReasoningBlocks", tags);
    const answer = dropLeadingBlock(text, tags);
    const scanner = createTagScanner(tags);
    let result = "";
    let isRemoved = answer !== text;
    for (const event of [...scanner.push(answer), ...scanner.end()]) {
        if (event.type === "open") isRemoved = true;
        else if (event.type === "text" && event.tag === undefined) {
            result += event.text;
        }
    }

    return isRemoved ? result.trimStart() : result;
}

/** Drops the text up to a closing tag that no opening tag comes before. */
function dropLeadingBlock(text: string, tags: readonly string[]): string {
    for (const tag of tags) {
        const closing = `</${tag}>`;
        const end = text.indexOf(closing);
        if (end === -1) continue;
        const before = text.slice(0, end);
        if (!tags.some((name) => before.includes(`<${name}`))) {
            return text.slice(end + closing.length);
        }
    }

    return text;
}
