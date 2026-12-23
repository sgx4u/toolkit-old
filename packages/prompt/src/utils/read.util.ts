import type { PromptProviderFieldsType } from "../types/prompt-message.type.js";
import type { PromptProviderType } from "../types/prompt-message.type.js";
import { isNode, type NodeType } from "./message.util.js";

/** The value as an object, or the error for input that is not one. */
export function requireNode(
    functionName: string,
    argument: string,
    value: unknown,
): NodeType {
    if (!isNode(value)) {
        throw createReadError(functionName, argument, "an object", value);
    }

    return value;
}

/** The value as a string, or the error for input that is not one. */
export function requireText(
    functionName: string,
    argument: string,
    value: unknown,
): string {
    if (typeof value !== "string") {
        throw createReadError(functionName, argument, "a string", value);
    }

    return value;
}

/** The error for input that does not have the provider's shape. */
export function createReadError(
    functionName: string,
    argument: string,
    requirement: string,
    value: unknown,
): RangeError {
    return new RangeError(
        `${functionName}: ${argument} must be ${requirement}, received ${JSON.stringify(value)}`,
    );
}

/**
 * The fields of `node` the neutral shape did not take, as `providerFields`, or
 * nothing to spread when there are none. Absent, `null` and empty list values
 * are not kept.
 */
export function keepFields(
    provider: PromptProviderType,
    node: NodeType,
    taken: string[],
): { providerFields?: PromptProviderFieldsType } {
    const entries = Object.entries(node).filter(
        ([key, value]) =>
            !taken.includes(key) &&
            value !== undefined &&
            value !== null &&
            !(Array.isArray(value) && value.length === 0),
    );

    return entries.length === 0
        ? {}
        : { providerFields: { [provider]: Object.fromEntries(entries) } };
}
