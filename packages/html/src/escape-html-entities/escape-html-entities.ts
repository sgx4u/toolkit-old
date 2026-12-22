import { readTextArguments } from "../utils/arguments.util.js";
import { escapeHtmlEntityText } from "../utils/html-entities.util.js";
import type { EscapeHtmlEntitiesArgumentsType } from "./escape-html-entities.type.js";

/**
 * Escapes characters that HTML or XML would treat as markup.
 *
 * The call takes the text itself or one arguments object. Every level
 * escapes `&`, `<`, `>`, `"` and `'`, and `"xml"` escapes nothing else.
 * `"html4"` also escapes characters outside ASCII that have an HTML 4.01
 * name, and `"html5"`, the default, those with any HTML name. Other ASCII
 * text stays as it is. A markup character without a name at the level
 * becomes a decimal reference. Nothing throws and no input is mutated.
 *
 * @example
 * escapeHtmlEntities("<") // "&lt;"
 * escapeHtmlEntities({ text: "'", level: "xml" }) // "&apos;"
 * escapeHtmlEntities({ text: "'", level: "html4" }) // "&#39;"
 * escapeHtmlEntities("é") // "&eacute;"
 * @see {@link unescapeHtmlEntities} Decodes named and numeric references.
 * @see {@link escapeHtml} Escapes only the five markup characters.
 */
export function escapeHtmlEntities(
    input: string | EscapeHtmlEntitiesArgumentsType,
): string {
    const { text, level = "html5" } =
        readTextArguments<EscapeHtmlEntitiesArgumentsType>(input);

    return escapeHtmlEntityText({ text, level });
}
