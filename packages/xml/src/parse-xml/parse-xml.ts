import { maximumDepth } from "../constants/xml.constant.js";
import {
    findDisallowedXmlCharacter,
    isSpacePreserved,
    readXmlName,
} from "../utils/xml.util.js";
import type { XmlElementNodeType } from "./parse-xml.type.js";

/** The XML declaration, which can only start a document. */
const declarationPattern =
    /<\?xml[ \t\n]+version[ \t\n]*=[ \t\n]*(?:"1\.[0-9]+"|'1\.[0-9]+')(?:[ \t\n]+encoding[ \t\n]*=[ \t\n]*(?:"[A-Za-z][\w.-]*"|'[A-Za-z][\w.-]*'))?(?:[ \t\n]+standalone[ \t\n]*=[ \t\n]*(?:"(?:yes|no)"|'(?:yes|no)'))?[ \t\n]*\?>/y;

/** A reference to one of the five named characters or to a code point. */
const referencePattern =
    /&(?:(lt|gt|amp|apos|quot)|#([0-9]+)|#x([0-9a-fA-F]+));/y;

const namedCharacters: Readonly<Record<string, string>> = {
    lt: "<",
    gt: ">",
    amp: "&",
    apos: "'",
    quot: '"',
};

/** An element whose end tag has not been read. */
type FrameType = {
    element: XmlElementNodeType;
    isPreserving: boolean;
    /** Text read since the last child, not yet added. */
    text: string;
    /** Whether any of its text is more than the layout of the file. */
    hasContentText: boolean;
};

/** Something read from the source, and the index after it. */
type ReadType<Value> = { value: Value; end: number };

/**
 * Reads a well-formed XML 1.0 document into a tree and returns its root
 * element, or `undefined` when the text is not well formed.
 *
 * Names keep their case and prefix, and every value stays text: `007` is not
 * turned into a number. `children` is always a list, in order. CDATA sections
 * and references become part of the text around them, comments inside the
 * root stay as nodes, and the XML declaration, processing instructions and
 * anything else outside the root are left out. A byte order mark is skipped
 * and line breaks become `\n`.
 *
 * In an element that holds elements or comments and no other text, spaces
 * that include a line break are the layout of the file and are left out.
 * They stay under `xml:space="preserve"`, and when written as a CDATA section
 * or a reference.
 *
 * A `<!DOCTYPE>` is skipped without being checked. Nothing it declares is
 * read, expanded or loaded: a reference to an entity it defines gives
 * `undefined`, and the attribute defaults it lists are not added.
 *
 * A wrong or missing end tag, a second root, a repeated attribute, an unknown
 * reference, a character XML cannot hold and an element more than 500 deep
 * all give `undefined`. Namespaces are not resolved. The text is already
 * decoded, so the encoding named in the declaration is not used.
 *
 * @example
 * parseXml('<price currency="INR">007</price>');
 * // { type: "element", name: "price", attributes: { currency: "INR" },
 * //   children: [{ type: "text", text: "007" }] }
 * @example
 * parseXml("<a><b></a></b>");
 * // undefined
 *
 * @see {@link findXmlElements}
 * @see {@link formatXml}
 */
export function parseXml(text: string): XmlElementNodeType | undefined {
    const source = text.replace(/^\uFEFF/, "").replaceAll(/\r\n?/g, "\n");
    if (findDisallowedXmlCharacter(source) !== undefined) return undefined;

    const start = skipProlog(source);
    if (start === undefined) return undefined;

    const root = readRoot(source, start);
    if (root === undefined) return undefined;

    return skipMisc(source, root.end) === source.length
        ? root.value
        : undefined;
}

/** The index of the root element, past the declaration and the DOCTYPE. */
function skipProlog(source: string): number | undefined {
    declarationPattern.lastIndex = 0;
    const declaration = declarationPattern.exec(source);
    const start = skipMisc(source, declaration?.[0].length ?? 0);
    if (start === undefined || !source.startsWith("<!DOCTYPE", start)) {
        return start;
    }
    const end = skipDoctype(source, start);

    return end === undefined ? undefined : skipMisc(source, end);
}

/** The index past the spaces, comments and processing instructions. */
function skipMisc(source: string, start: number): number | undefined {
    let index: number | undefined = start;
    while (index !== undefined) {
        index = skipSpaces(source, index);
        if (source.startsWith("<!--", index)) {
            index = readComment(source, index)?.end;
        } else if (source.startsWith("<?", index)) {
            index = skipProcessingInstruction(source, index);
        } else {
            return index;
        }
    }

    return undefined;
}

/** The index past the spaces, tabs and line breaks at `index`. */
function skipSpaces(source: string, index: number): number {
    let end = index;
    while (
        source[end] === " " ||
        source[end] === "\n" ||
        source[end] === "\t"
    ) {
        end += 1;
    }

    return end;
}

/** Reads the comment at `start`, which cannot hold `--`. */
function readComment(
    source: string,
    start: number,
): ReadType<string> | undefined {
    const end = source.indexOf("--", start + 4);
    if (end === -1 || source[end + 2] !== ">") return undefined;

    return { value: source.slice(start + 4, end), end: end + 3 };
}

/** The index past the processing instruction at `start`. */
function skipProcessingInstruction(
    source: string,
    start: number,
): number | undefined {
    const target = readXmlName(source, start + 2);
    if (target === undefined || target.toLowerCase() === "xml") {
        return undefined;
    }
    const afterTarget = start + 2 + target.length;
    if (source.startsWith("?>", afterTarget)) return afterTarget + 2;
    if (skipSpaces(source, afterTarget) === afterTarget) return undefined;

    const end = source.indexOf("?>", afterTarget);

    return end === -1 ? undefined : end + 2;
}

/**
 * The index past the DOCTYPE at `start`. Only its end is looked for, past
 * quoted values, comments, processing instructions and one `[…]` subset.
 */
function skipDoctype(source: string, start: number): number | undefined {
    const nameStart = skipSpaces(source, start + 9);
    if (nameStart === start + 9) return undefined;
    if (readXmlName(source, nameStart) === undefined) return undefined;

    let isInSubset = false;
    let index = nameStart;
    while (index < source.length) {
        const character = source.charAt(index);
        let end = index + 1;
        if (character === '"' || character === "'") {
            end = source.indexOf(character, index + 1) + 1;
        } else if (isInSubset && source.startsWith("<!--", index)) {
            end = readComment(source, index)?.end ?? 0;
        } else if (isInSubset && source.startsWith("<?", index)) {
            end = skipProcessingInstruction(source, index) ?? 0;
        } else if (character === "[") {
            if (isInSubset) return undefined;
            isInSubset = true;
        } else if (character === "]") {
            if (!isInSubset) return undefined;
            end = skipSpaces(source, index + 1);
            return source[end] === ">" ? end + 1 : undefined;
        } else if (!isInSubset && character === ">") {
            return end;
        } else if (!isInSubset && character === "<") {
            return undefined;
        }
        if (end <= index) return undefined;
        index = end;
    }

    return undefined;
}

/**
 * Reads the element at `start` with everything inside it. It keeps its own
 * list of open elements, so nesting does not use the call stack.
 */
function readRoot(
    source: string,
    start: number,
): ReadType<XmlElementNodeType> | undefined {
    const open: FrameType[] = [];
    let index = start;
    for (;;) {
        const frame = open.at(-1);
        let end: number | undefined;
        if (frame !== undefined && source[index] !== "<") {
            end = readText(source, index, frame);
        } else if (frame !== undefined && source.startsWith("<!--", index)) {
            const comment = readComment(source, index);
            if (comment !== undefined) addComment(frame, comment.value);
            end = comment?.end;
        } else if (
            frame !== undefined &&
            source.startsWith("<![CDATA[", index)
        ) {
            end = readCharacterData(source, index, frame);
        } else if (frame !== undefined && source.startsWith("<?", index)) {
            end = skipProcessingInstruction(source, index);
        } else if (frame !== undefined && source.startsWith("</", index)) {
            end = readEndTag(source, index, frame.element.name);
            if (end !== undefined) {
                closeElement(frame);
                open.pop();
                if (open.length === 0) return { value: frame.element, end };
            }
        } else {
            const tag = readStartTag(source, index);
            if (tag === undefined || open.length === maximumDepth) {
                return undefined;
            }
            const { element, isEmpty } = tag.value;
            if (frame !== undefined) addElement(frame, element);
            if (!isEmpty) {
                open.push({
                    element,
                    isPreserving: isSpacePreserved(
                        element.attributes,
                        frame?.isPreserving ?? false,
                    ),
                    text: "",
                    hasContentText: false,
                });
            } else if (frame === undefined) {
                return { value: element, end: tag.end };
            }
            end = tag.end;
        }
        if (end === undefined) return undefined;
        index = end;
    }
}

/** Reads the text up to the next tag into the frame. */
function readText(
    source: string,
    start: number,
    frame: FrameType,
): number | undefined {
    const end = source.indexOf("<", start);
    if (end === -1) return undefined;

    const raw = source.slice(start, end);
    if (raw.includes("]]>")) return undefined;
    const text = decodeReferences(raw);
    if (text === undefined) return undefined;

    frame.text += text;
    if (/[^ \t\n]/.test(raw)) frame.hasContentText = true;

    return end;
}

/** The text with its references replaced, or `undefined` for a bad one. */
function decodeReferences(text: string): string | undefined {
    let output = "";
    let copied = 0;
    for (
        let index = text.indexOf("&");
        index !== -1;
        index = text.indexOf("&", copied)
    ) {
        referencePattern.lastIndex = index;
        const match = referencePattern.exec(text);
        if (match === null) return undefined;

        const [reference, name, decimal, hexadecimal] = match;
        const character =
            name === undefined
                ? decodeCodePoint(Number(decimal ?? `0x${String(hexadecimal)}`))
                : namedCharacters[name];
        if (character === undefined) return undefined;
        output += text.slice(copied, index) + character;
        copied = index + reference.length;
    }

    return output + text.slice(copied);
}

/** The character of a code point, if XML 1.0 can hold it. */
function decodeCodePoint(codePoint: number): string | undefined {
    if (codePoint > 0x10_ff_ff) return undefined;
    const character = String.fromCodePoint(codePoint);

    return findDisallowedXmlCharacter(character) === undefined
        ? character
        : undefined;
}

/** Adds a comment after the text before it. */
function addComment(frame: FrameType, text: string): void {
    addText(frame);
    frame.element.children.push({ type: "comment", text });
}

/** Adds the text read since the last child as one node. */
function addText(frame: FrameType): void {
    if (frame.text === "") return;
    frame.element.children.push({ type: "text", text: frame.text });
    frame.text = "";
}

/** Reads the CDATA section at `start` into the frame. */
function readCharacterData(
    source: string,
    start: number,
    frame: FrameType,
): number | undefined {
    const end = source.indexOf("]]>", start + 9);
    if (end === -1) return undefined;

    const text = source.slice(start + 9, end);
    frame.text += text;
    if (text !== "") frame.hasContentText = true;

    return end + 3;
}

/** The index past the end tag at `start`, which must be for `name`. */
function readEndTag(
    source: string,
    start: number,
    name: string,
): number | undefined {
    if (readXmlName(source, start + 2) !== name) return undefined;
    const end = skipSpaces(source, start + 2 + name.length);

    return source[end] === ">" ? end + 1 : undefined;
}

/** Adds the last text and drops the text that is only layout. */
function closeElement(frame: FrameType): void {
    addText(frame);
    const { children } = frame.element;
    if (frame.hasContentText || frame.isPreserving) return;
    if (children.every((child) => child.type === "text")) return;

    frame.element.children = children.filter(
        (child) => child.type !== "text" || !child.text.includes("\n"),
    );
}

/** Reads the start tag or empty element tag at `start`. */
function readStartTag(
    source: string,
    start: number,
): ReadType<{ element: XmlElementNodeType; isEmpty: boolean }> | undefined {
    if (source[start] !== "<") return undefined;
    const name = readXmlName(source, start + 1);
    if (name === undefined) return undefined;

    const attributes = new Map<string, string>();
    let index = start + 1 + name.length;
    for (;;) {
        const next = skipSpaces(source, index);
        const isEmpty = source.startsWith("/>", next);
        if (isEmpty || source[next] === ">") {
            return {
                value: {
                    element: {
                        type: "element",
                        name,
                        attributes: Object.fromEntries(attributes),
                        children: [],
                    },
                    isEmpty,
                },
                end: next + (isEmpty ? 2 : 1),
            };
        }
        if (next === index) return undefined;

        const attribute = readAttribute(source, next);
        if (attribute === undefined) return undefined;
        const [attributeName, value] = attribute.value;
        if (attributes.has(attributeName)) return undefined;
        attributes.set(attributeName, value);
        index = attribute.end;
    }
}

/** Reads one `name="value"` at `start`. */
function readAttribute(
    source: string,
    start: number,
): ReadType<[string, string]> | undefined {
    const name = readXmlName(source, start);
    if (name === undefined) return undefined;
    const equals = skipSpaces(source, start + name.length);
    if (source[equals] !== "=") return undefined;

    const open = skipSpaces(source, equals + 1);
    const quote = source[open];
    if (quote !== '"' && quote !== "'") return undefined;
    const close = source.indexOf(quote, open + 1);
    if (close === -1) return undefined;

    const raw = source.slice(open + 1, close);
    if (raw.includes("<")) return undefined;
    // Written spaces become plain spaces; referenced ones are kept.
    const value = decodeReferences(raw.replaceAll(/[\t\n]/g, " "));

    return value === undefined
        ? undefined
        : { value: [name, value], end: close + 1 };
}

/** Adds a child element after the text before it. */
function addElement(frame: FrameType, element: XmlElementNodeType): void {
    addText(frame);
    frame.element.children.push(element);
}
