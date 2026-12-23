import { interpolate } from "@sgx4u/string-toolkit";
import { getTemplateVariables } from "../get-template-variables/get-template-variables.js";
import type { FormatPromptArgumentsType } from "./format-prompt.type.js";

/**
 * Fills the `{{name}}` placeholders of a template, and throws when a value is
 * missing.
 *
 * It fills like `interpolate` of the string toolkit, which writes a missing
 * value as nothing. Here a value that is absent, `undefined` or `null` is an
 * error. A filled value is never read as a template, so user text cannot add
 * placeholders. Values are written with `String`, and values the template does
 * not name are ignored. With a literal template TypeScript reports a missing or
 * misspelled name.
 *
 * @throws {@link RangeError} When a placeholder has no value.
 * @example
 * formatPrompt({ template: "Hi {{name}}", values: { name: "Ada" } }) // "Hi Ada"
 * formatPrompt({ template: "{{a}}", values: { a: "{{b}}" } }) // "{{b}}"
 * @see {@link getTemplateVariables} Lists the names a template needs.
 */
export function formatPrompt<const Template extends string>({
    template,
    values,
}: FormatPromptArgumentsType<Template>): string {
    const filled = values as Record<string, unknown>;
    for (const name of getTemplateVariables(template)) {
        const value = Object.hasOwn(filled, name) ? filled[name] : undefined;
        if (value === undefined || value === null) {
            throw new RangeError(
                `formatPrompt: values.${name} must be given, received ${value}`,
            );
        }
    }

    return interpolate({
        template,
        values: filled,
        pattern: "double-curly",
        missing: "keep",
    });
}
