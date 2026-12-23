/** A part of a Gemini `Content`. */
export type GeminiPartType = Record<string, unknown>;

/** One turn as Gemini takes it. */
export type GeminiContentType = {
    role: "user" | "model";
    parts: GeminiPartType[];
    [field: string]: unknown;
};

/** The parts of a `generateContent` request that hold the chat. */
export type GeminiRequestType = {
    /** The system text, absent when the list has none. */
    systemInstruction?: { parts: GeminiPartType[] };
    contents: GeminiContentType[];
};
