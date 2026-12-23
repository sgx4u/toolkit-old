/**
 * A provider message format: `"openai-chat"` is OpenAI Chat Completions and
 * the servers that copy it, `"anthropic"` the Messages API and `"gemini"` the
 * `generateContent` method.
 */
export type PromptProviderType = "openai-chat" | "anthropic" | "gemini";

/**
 * Fields of a provider that the neutral shape has no place for, such as
 * `cache_control`. The converter of that provider writes them back and the
 * others ignore them.
 */
export type PromptProviderFieldsType = Partial<
    Record<PromptProviderType, Record<string, unknown>>
>;

/** Where the bytes of an image or a file are: a URL, or Base64 text. */
export type PromptSourceType =
    | {
          /** The address of the image or file. */
          url: string;
          /** Its media type, such as `"image/png"`, when known. */
          mediaType?: string;
          data?: never;
      }
    | {
          /** The content as Base64, without a `data:` prefix. */
          data: string;
          /** Its media type, such as `"image/png"`. */
          mediaType: string;
          url?: never;
      };

/** A piece of text. */
export type PromptTextPartType = {
    type: "text";
    /** The text. */
    text: string;
    /** The signature Gemini put on this part, sent back as it came. */
    thoughtSignature?: string;
    providerFields?: PromptProviderFieldsType;
};

/** An image. */
export type PromptImagePartType = PromptSourceType & {
    type: "image";
    providerFields?: PromptProviderFieldsType;
};

/** A file such as a PDF or an audio recording. */
export type PromptFilePartType = PromptSourceType & {
    type: "file";
    /** The file name or title. */
    name?: string;
    providerFields?: PromptProviderFieldsType;
};

/** A tool the model asked the app to run. */
export type PromptToolCallPartType = {
    type: "toolCall";
    /** The id its result answers. Only Gemini may give none. */
    id: string | undefined;
    /** The name of the tool. */
    name: string;
    /** The parsed arguments, or their JSON text. */
    arguments: unknown;
    /** The signature Gemini put on this call, sent back as it came. */
    thoughtSignature?: string;
    providerFields?: PromptProviderFieldsType;
};

/** Reasoning a model wrote before it answered, to be sent back to it. */
export type PromptReasoningPartType = {
    type: "reasoning";
    /** The provider that wrote it. No other provider accepts it. */
    provider: "anthropic" | "gemini";
    /** The reasoning text, which may be empty. */
    text: string;
    /** The signature that proves the text is unchanged. */
    signature?: string;
    providerFields?: PromptProviderFieldsType;
};

/**
 * A part only one provider knows, kept as it came so that a round trip loses
 * nothing.
 */
export type PromptProviderPartType = {
    type: "provider";
    /** The provider whose converter can write it. */
    provider: PromptProviderType;
    /** The part exactly as the provider shapes it. */
    value: Record<string, unknown>;
};

/** One part of the content of a message. */
export type PromptPartType =
    | PromptTextPartType
    | PromptImagePartType
    | PromptFilePartType
    | PromptToolCallPartType
    | PromptReasoningPartType
    | PromptProviderPartType;

/** Instructions for the model. */
export type PromptSystemMessageType = {
    role: "system";
    content: string | (PromptTextPartType | PromptProviderPartType)[];
    providerFields?: PromptProviderFieldsType;
};

/** What the user says. */
export type PromptUserMessageType = {
    role: "user";
    content:
        | string
        | (
              | PromptTextPartType
              | PromptImagePartType
              | PromptFilePartType
              | PromptProviderPartType
          )[];
    providerFields?: PromptProviderFieldsType;
};

/** What the model said and asked for. */
export type PromptAssistantMessageType = {
    role: "assistant";
    content: string | PromptPartType[];
    providerFields?: PromptProviderFieldsType;
};

/** The result of one tool call. */
export type PromptToolMessageType = {
    role: "tool";
    /** The id of the call it answers, when the call has one. */
    toolCallId: string | undefined;
    /** The name of the tool. Gemini needs it when the call is not in the list. */
    name?: string;
    content:
        | string
        | (
              | PromptTextPartType
              | PromptImagePartType
              | PromptFilePartType
              | PromptProviderPartType
          )[];
    /** `true` when the tool failed. */
    isError?: boolean;
    providerFields?: PromptProviderFieldsType;
};

/** One message of the neutral list every converter reads or writes. */
export type PromptMessageType =
    | PromptSystemMessageType
    | PromptUserMessageType
    | PromptAssistantMessageType
    | PromptToolMessageType;
