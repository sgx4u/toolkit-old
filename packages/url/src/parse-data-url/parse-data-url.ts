import { decodeBase64ToBytes } from "@sgx4u/encoding-toolkit";
import { decodePercent } from "../utils/percent.util.js";
import { cleanUrlText } from "../utils/url-text.util.js";
import type { DataUrlType } from "./parse-data-url.type.js";

/**
 * Reads the type and the bytes of a `data:` URL.
 *
 * The URL is read as a browser reads it: a `#` ends the data, percent escapes
 * are decoded and Base64 may hold spaces and omit its padding. Without a type
 * the answer is `text/plain` with the charset `US-ASCII`, as the standard
 * says. Text that is not a `data:` URL, has no comma or holds bad Base64
 * gives `undefined`.
 *
 * @example
 * parseDataUrl("data:text/plain;charset=utf-8,a%20b") // { mediaType: "text/plain", parameters: { charset: "utf-8" }, bytes: Uint8Array [97, 32, 98], isBase64: false }
 * parseDataUrl("data:image/png;base64,iVA=") // { mediaType: "image/png", parameters: {}, bytes: Uint8Array [137, 80], isBase64: true }
 * parseDataUrl("https://example.com") // undefined
 * @see {@link formatDataUrl} Writes a `data:` URL.
 */
export function parseDataUrl(url: string): DataUrlType | undefined {
    const text = cleanUrlText(url).split("#", 1)[0]!;
    const comma = text.indexOf(",");
    if (!/^data:/i.test(text) || comma === -1) return undefined;

    let head = text.slice("data:".length, comma).trim();
    const lastSemicolon = head.lastIndexOf(";");
    const isBase64 =
        lastSemicolon !== -1 &&
        head
            .slice(lastSemicolon + 1)
            .trim()
            .toLowerCase() === "base64";
    if (isBase64) head = head.slice(0, lastSemicolon);

    const body = text.slice(comma + 1);
    const bytes = isBase64
        ? decodeBase64ToBytes(decodePercent(body))
        : decodeBytes(body);

    return bytes === undefined
        ? undefined
        : { ...readMediaType(head), bytes, isBase64 };
}

/** Turns percent-encoded text into bytes. */
function decodeBytes(body: string): Uint8Array<ArrayBuffer> {
    const source = new TextEncoder().encode(body);
    const bytes = new Uint8Array(source.length);
    let length = 0;

    for (let index = 0; index < source.length; index += 1) {
        let byte = source[index]!;
        if (byte === 0x25) {
            const hex = String.fromCharCode(
                source[index + 1] ?? 0,
                source[index + 2] ?? 0,
            );
            if (/^[\da-f]{2}$/i.test(hex)) {
                byte = Number.parseInt(hex, 16);
                index += 2;
            }
        }
        bytes[length] = byte;
        length += 1;
    }

    return bytes.slice(0, length);
}

/** Reads the type and its parameters from the text before the comma. */
function readMediaType(
    head: string,
): Pick<DataUrlType, "mediaType" | "parameters"> {
    // A `;` inside a quoted value does not end the parameter.
    const [first = "", ...rest] = Array.from(
        `;${head}`.matchAll(/;((?:="[^"]*"|[^;])*)/g),
        (match) => match[1]!,
    );
    const type = first.trim().toLowerCase();
    if (head === "" || (type !== "" && !/^[^\s/]+\/[^\s/]+$/.test(type))) {
        return {
            mediaType: "text/plain",
            parameters: { charset: "US-ASCII" },
        };
    }

    const parameters = new Map<string, string>();
    for (const parameter of rest) {
        const equals = parameter.indexOf("=");
        const name = parameter.slice(0, equals).trim().toLowerCase();
        if (equals === -1 || name === "" || parameters.has(name)) continue;
        const value = parameter.slice(equals + 1).trim();
        parameters.set(
            name,
            value.length > 1 && value.startsWith('"') && value.endsWith('"')
                ? value.slice(1, -1)
                : value,
        );
    }

    return {
        mediaType: type || "text/plain",
        parameters: Object.fromEntries(parameters),
    };
}
