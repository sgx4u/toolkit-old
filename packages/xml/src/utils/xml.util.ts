const nameStart = String.raw`:A-Z_a-z\u{C0}-\u{D6}\u{D8}-\u{F6}\u{F8}-\u{2FF}\u{370}-\u{37D}\u{37F}-\u{1FFF}\u{200C}-\u{200D}\u{2070}-\u{218F}\u{2C00}-\u{2FEF}\u{3001}-\u{D7FF}\u{F900}-\u{FDCF}\u{FDF0}-\u{FFFD}\u{10000}-\u{EFFFF}`;
const combiningMarks = String.raw`\u{300}-\u{36F}`;
const nameRest = String.raw`\-.0-9\u{B7}\u{203F}-\u{2040}`;

/** A name of XML 1.0, read at `lastIndex`. */
const namePattern = new RegExp(
    `[${nameStart}][${combiningMarks}${nameStart}${nameRest}]*`,
    "uy",
);

/** A character that no XML 1.0 document can hold. */
const disallowedCharacterPattern =
    /[^\t\n\r\u{20}-\u{D7FF}\u{E000}-\u{FFFD}\u{10000}-\u{10FFFF}]/u;

/** The XML name that starts at `index`, or `undefined` when none does. */
export function readXmlName(text: string, index: number): string | undefined {
    namePattern.lastIndex = index;

    return namePattern.exec(text)?.[0];
}

/** The first character of `text` that XML 1.0 cannot hold, if there is one. */
export function findDisallowedXmlCharacter(text: string): string | undefined {
    return disallowedCharacterPattern.exec(text)?.[0];
}

/**
 * Whether spaces are kept inside an element with these attributes, by its
 * `xml:space` or else by what its parent says.
 */
export function isSpacePreserved(
    attributes: Readonly<Record<string, string>>,
    isParentPreserving: boolean,
): boolean {
    const space = Object.hasOwn(attributes, "xml:space")
        ? attributes["xml:space"]
        : undefined;
    if (space === "preserve") return true;

    return space === "default" ? false : isParentPreserving;
}
