/** A message as OpenAI Chat Completions takes it. */
export type OpenAiMessageType = {
    role: string;
    content?: string | Record<string, unknown>[] | null;
    tool_calls?: Record<string, unknown>[];
    tool_call_id?: string;
    [field: string]: unknown;
};
