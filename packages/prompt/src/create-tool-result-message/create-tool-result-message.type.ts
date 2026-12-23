import type { PromptToolCallPartType } from "../types/prompt-message.type.js";

/** Arguments of `createToolResultMessage`. */
export type CreateToolResultMessageArgumentsType = {
    /**
     * The call being answered, such as a `toolCall` part or a call of a tool
     * built with `@sgx4u/llm-toolkit`.
     */
    toolCall: Pick<PromptToolCallPartType, "id" | "name">;
    /** What the tool returned, or the `Error` it threw. */
    result: unknown;
};
