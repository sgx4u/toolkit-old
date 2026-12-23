import type { CountTokensType } from "../types/chunk.type.js";

/** The arguments of `truncateMessagesToTokens`. */
export type TruncateMessagesToTokensArgumentsType<MessageType extends object> =
    {
        /** The chat history, oldest first. */
        messages: readonly MessageType[];
        /**
         * The most tokens the kept history may hold. A positive integer.
         */
        maxTokens: number;
        /**
         * Counts the tokens of a text. Pass the tokenizer of your model for
         * exact sizes.
         *
         * @defaultValue `estimateTokenCount` of `@sgx4u/token-toolkit`
         */
        countTokens?: CountTokensType;
        /**
         * Turns one message into the text that is counted. The default reads
         * `content` when it is a string, followed by `tool_calls` and
         * `function_call` as JSON when the message has them. It writes any other
         * message with `JSON.stringify`.
         *
         * @defaultValue The string `content` with the calls of the message, or
         * `JSON.stringify(message)`
         */
        toText?: (message: MessageType) => string;
        /**
         * Tokens added for each kept message, on top of the counted text. A
         * non-negative integer. Use it for the role and the separators a chat
         * API counts around every message.
         *
         * @defaultValue 0
         */
        overheadTokens?: number;
        /**
         * The text written between the texts of two kept messages before they
         * are counted together.
         *
         * @defaultValue "\\n"
         */
        separator?: string;
        /**
         * Tells whether a message is a leading system message. Only a run of
         * such messages at the start of the history is kept as system
         * messages.
         *
         * @defaultValue A message whose `role` is `"system"` or `"developer"`
         */
        isSystem?: (message: MessageType, index: number) => boolean;
        /**
         * Tells whether the kept run of newest messages may start at this
         * message. Return `false` for a message that must stay with the one
         * before it, as a tool result does.
         *
         * @defaultValue Rejects a message whose `role` is `"tool"` or
         * `"function"`, a message that holds a `tool_result` block or a
         * `functionResponse` part, an item whose `type` ends in
         * `_call_output`, a `_call` item right after another one, and an item
         * right after a `reasoning` item
         */
        canStartRun?: (
            message: MessageType,
            index: number,
            messages: readonly MessageType[],
        ) => boolean;
    };
