import type {
    PromptFilePartType,
    PromptImagePartType,
    PromptMessageType,
} from "../types/prompt-message.type.js";

/** How a message list is counted. */
export type MessageTokenOptionsType = {
    /**
     * Counts the tokens of a text, such as `countTokens` of the token toolkit.
     *
     * @defaultValue `estimateTokenCount` of the token toolkit
     */
    countTokens?: (text: string) => number;
    /**
     * Counts an image or a file, whose cost depends on the model and cannot be
     * read from its text.
     *
     * @defaultValue a function that gives `1600`, about one large image; a long PDF costs far more
     */
    countMediaTokens?: (
        /** The image or file. */
        part: PromptImagePartType | PromptFilePartType,
    ) => number;
    /**
     * Tokens added for each message, for its role and framing.
     *
     * @defaultValue `4`
     */
    messageOverheadTokens?: number;
};

/** Arguments of `countMessageTokens`. */
export type CountMessageTokensArgumentsType = MessageTokenOptionsType & {
    /** The list to count. */
    messages: readonly PromptMessageType[];
};
