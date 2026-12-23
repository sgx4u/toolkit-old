import {
    anthropicCodes,
    anthropicTypes,
    anthropicWording,
    geminiStatuses,
    geminiWording,
    openaiCodes,
    openaiOversizeWording,
    openaiTypes,
    openaiWording,
} from "../data/error-kinds.data.js";
import { readErrorBody } from "../utils/error-body.util.js";
import type { ErrorBodyType } from "../utils/error-body.util.js";
import { isDailyQuota } from "../utils/gemini-quota.util.js";
import type { LlmErrorKindType, LlmErrorType } from "./parse-llm-error.type.js";

type ReadingType = {
    provider: LlmErrorType["provider"];
    code: string | undefined;
    kind: LlmErrorKindType | undefined;
};

/**
 * Reads the error of OpenAI, Anthropic or Gemini as one shape that says what
 * to do about it.
 *
 * The argument is a parsed body, its JSON text, or the error the provider's
 * JavaScript SDK throws. The kind comes from the provider's error code, type
 * or status. The words of the message are read only for a case the code does
 * not tell, such as a prompt that is too long for Anthropic or Gemini, or one
 * OpenAI request above the whole per-minute token limit, which is
 * `invalidRequest` and not retryable. A name
 * that is not known falls back to the HTTP status. An `error` with no name but
 * a numeric `code` from 400 to 599, as some OpenAI-compatible servers send, is
 * read by that status. `rateLimit`, `overloaded` and `serverError` are
 * retryable.
 *
 * The result is `undefined` for a value in none of the three shapes, such as
 * a network error, an HTML page or a body with another layout, and for an
 * unknown name without a status, such as an error event in a stream that has
 * no code. Nothing throws and no input is mutated.
 *
 * @example
 * parseLlmError({
 *     error: { message: "Slow down.", type: "rate_limit_error", code: "slow_down" },
 * })
 * // { kind: "rateLimit", message: "Slow down.", status: undefined, code: "slow_down", provider: "openai", isRetryable: true }
 * parseLlmError({
 *     type: "error",
 *     error: { type: "invalid_request_error", message: "prompt is too long: 9 tokens > 8 maximum" },
 * })?.kind // "contextTooLong"
 * parseLlmError(new Error("Connection error.")) // undefined
 * @see {@link getGeminiRetryDelay} Reads how long a Gemini error asks to wait.
 * @see {@link readLlmStream} Rejects with an error this function reads.
 */
export function parseLlmError(error: unknown): LlmErrorType | undefined {
    const found = readErrorBody(error);
    if (found === undefined) return undefined;

    const { message: text, code: number } = found.error;
    const message = typeof text === "string" ? text : "";
    const reading = readReading(found, message);
    if (reading === undefined) return undefined;

    const status =
        found.status ?? (typeof number === "number" ? number : undefined);
    const kind = reading.kind ?? readStatusKind(status);
    if (kind === undefined) return undefined;

    return {
        kind,
        message,
        status,
        code: reading.code,
        provider: reading.provider,
        isRetryable: ["rateLimit", "overloaded", "serverError"].includes(kind),
    };
}

/** Tells the three body shapes apart and reads the names each one uses. */
function readReading(
    { error, body }: ErrorBodyType,
    message: string,
): ReadingType | undefined {
    const { type, code, status, details } = error;
    if (body["type"] === "error" && typeof type === "string") {
        const detail = (details as { error_code?: unknown } | null | undefined)
            ?.error_code;
        const name = typeof detail === "string" ? detail : undefined;
        return {
            provider: "anthropic",
            code: name ?? type,
            kind:
                lookUp(anthropicCodes, name) ??
                matchWording(anthropicWording, message) ??
                lookUp(anthropicTypes, type),
        };
    }
    if (typeof status === "string" && typeof code === "number") {
        return {
            provider: "gemini",
            code: status,
            kind: readGeminiKind(status, details, message),
        };
    }
    const isOpenAi =
        typeof type === "string" ||
        "param" in error ||
        body["object"] === "response" ||
        // Some compatible servers send only the HTTP status, as the code.
        (typeof code === "number" && code >= 400 && code < 600);
    if (!isOpenAi) return undefined;

    const name = typeof code === "string" ? code : undefined;
    return {
        provider: "openai",
        code: name ?? (typeof type === "string" ? type : undefined),
        kind:
            matchWording(openaiOversizeWording, message) ??
            lookUp(openaiCodes, name) ??
            (name === undefined
                ? matchWording(openaiWording, message)
                : undefined) ??
            lookUp(openaiTypes, type),
    };
}

/** The kind of a Gemini error, which its details can narrow. */
function readGeminiKind(
    status: string,
    details: unknown,
    message: string,
): LlmErrorKindType | undefined {
    if (status === "RESOURCE_EXHAUSTED" && isDailyQuota(details)) {
        return "quotaExceeded";
    }
    const isBadKey =
        Array.isArray(details) &&
        details.some(
            (detail: unknown) =>
                (detail as { reason?: unknown } | null)?.reason ===
                "API_KEY_INVALID",
        );
    if (isBadKey) return "authentication";

    return (
        matchWording(geminiWording, message) ?? lookUp(geminiStatuses, status)
    );
}

/** The kind listed for a name the provider sent. */
function lookUp(
    kinds: Readonly<Record<string, LlmErrorKindType>>,
    name: unknown,
): LlmErrorKindType | undefined {
    return typeof name === "string" && Object.hasOwn(kinds, name)
        ? kinds[name]
        : undefined;
}

/** The kind of the first wording the message holds. */
function matchWording(
    wording: readonly [RegExp, LlmErrorKindType][],
    message: string,
): LlmErrorKindType | undefined {
    return wording.find(([pattern]) => pattern.test(message))?.[1];
}

/** The kind an HTTP error status stands for on its own. */
function readStatusKind(
    status: number | undefined,
): LlmErrorKindType | undefined {
    if (status === undefined || status < 400) return undefined;
    if (status === 401 || status === 403) return "authentication";
    if (status === 402) return "quotaExceeded";
    if (status === 429) return "rateLimit";
    if (status === 503 || status === 529) return "overloaded";

    return status < 500 ? "invalidRequest" : "serverError";
}
