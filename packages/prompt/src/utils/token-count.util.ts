import { estimateTokenCount } from "@sgx4u/token-toolkit";
import type { MessageTokenOptionsType } from "../count-message-tokens/count-message-tokens.type.js";
import type {
    PromptMessageType,
    PromptPartType,
} from "../types/prompt-message.type.js";
import { getParts } from "./message.util.js";

/** The tokens a message costs beside its content, when not given. */
export const defaultOverheadTokens = 4;

/** Throws for an overhead that is not a non-negative integer. */
export function assertOverhead(
    functionName: string,
    value: number | undefined,
): void {
    if (value !== undefined && !(Number.isInteger(value) && value >= 0)) {
        throw new RangeError(
            `${functionName}: messageOverheadTokens must be a non-negative integer, received ${value}`,
        );
    }
}

/** The tokens of one message. */
export function countOneMessage(
    message: PromptMessageType,
    {
        countTokens = estimateTokenCount,
        countMediaTokens = () => 1600,
        messageOverheadTokens = defaultOverheadTokens,
    }: MessageTokenOptionsType,
): number {
    let total = messageOverheadTokens;
    for (const part of getParts(message.content)) {
        if (part.type === "image" || part.type === "file") {
            total += countMediaTokens(part);
        } else {
            total += countTokens(readPartText(part));
        }
    }

    return total;
}

/** The text a part is counted by. */
function readPartText(part: PromptPartType): string {
    if (part.type === "text" || part.type === "reasoning") return part.text;
    if (part.type === "provider") return JSON.stringify(part.value);
    if (part.type !== "toolCall") return "";
    const text =
        typeof part.arguments === "string"
            ? part.arguments
            : (JSON.stringify(part.arguments) ?? "");

    return `${part.name}\n${text}`;
}
