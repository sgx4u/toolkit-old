/**
 * The form in which two reference labels are compared: without case, with
 * each run of whitespace as one space. Lower then upper case, so `ß` and `SS`
 * are one label, as in CommonMark.
 *
 * @example
 * normalizeLinkLabel(" The  Label") // "THE LABEL"
 */
export function normalizeLinkLabel(label: string): string {
    return label.trim().replace(/\s+/g, " ").toLowerCase().toUpperCase();
}
