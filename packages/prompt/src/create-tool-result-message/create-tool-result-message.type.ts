import type { PromptToolCallPartType } from "../types/prompt-message.type.js";

/** Arguments of `createToolResultMessage`. */
export type CreateToolResultMessageArgumentsType = {
    /**
     * The call being answered, such as a `toolCall` part or a tool call that
     * `readLlmResponse` of the llm toolkit returns.
     */
    toolCall: Pick<PromptToolCallPartType, "id" | "name">;
    /** What the tool returned, or the `Error` it threw. */
    result: unknown;
};
