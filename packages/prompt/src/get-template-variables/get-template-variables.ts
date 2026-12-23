/** A `{{name}}` placeholder, as `interpolate` of the string toolkit reads it. */
const placeholderPattern = /\{\{ *([A-Za-z0-9_]+) *\}\}/g;

/**
 * Lists the names of the `{{name}}` placeholders of a template.
 *
 * A name is ASCII letters, digits and underscores, and may have spaces around
 * it, as in `{{ name }}`. Each name is listed once, in the order it first
 * appears. Text that is not a placeholder, such as `{{first name}}`, is left
 * out. Nothing throws.
 *
 * @example
 * getTemplateVariables("Hi {{name}}, {{ name }} of {{city}}") // ["name", "city"]
 * getTemplateVariables("No placeholders") // []
 * @see {@link formatPrompt} Fills the placeholders.
 */
export function getTemplateVariables(template: string): string[] {
    const names = new Set<string>();
    for (const match of template.matchAll(placeholderPattern)) {
        names.add(match[1]!);
    }

    return [...names];
}
