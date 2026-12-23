import { parseHttpDate } from "@sgx4u/date-time-toolkit";
import { readCookiePair } from "../utils/cookie.util.js";
import type { SetCookieEntryType } from "./parse-set-cookie-header.type.js";

/**
 * Reads one `Set-Cookie` value: the name, the value and the attributes.
 *
 * Attribute names ignore case, and the last of a repeated one wins, as in a
 * browser. `Expires` is read as an HTTP date, also with `-` between day, month
 * and year; a bad date, a bad `Max-Age`, a bad `SameSite` or a path without
 * `/` is left out. `%XX` in the value is decoded. A value with no name or no
 * `=` gives `undefined`. Read several cookies from
 * `response.headers.getSetCookie()`, one call each. Nothing throws.
 * Unlike `set-cookie-parser`, a value with no name gives `undefined`.
 *
 * @example
 * parseSetCookieHeader("id=a1; Path=/; Max-Age=60; Secure; HttpOnly; SameSite=Lax")
 * // { name: "id", value: "a1", isSecure: true, isHttpOnly: true, isPartitioned: false, path: "/", maxAge: 60, sameSite: "lax" }
 * parseSetCookieHeader("no pair") // undefined
 * @see {@link formatSetCookieHeader} Writes one.
 * @see {@link parseCookieHeader} Reads a request `Cookie` header.
 */
export function parseSetCookieHeader(
    value: string,
): SetCookieEntryType | undefined {
    const [pair = "", ...attributes] = value.split(";");
    const cookie = readCookiePair(pair);
    if (cookie === undefined) return undefined;

    const entry: SetCookieEntryType = {
        ...cookie,
        isSecure: false,
        isHttpOnly: false,
        isPartitioned: false,
    };
    for (const attribute of attributes) {
        const equals = attribute.indexOf("=");
        const name = equals === -1 ? attribute : attribute.slice(0, equals);
        const text = equals === -1 ? "" : attribute.slice(equals + 1).trim();
        applyAttribute(entry, name.trim().toLowerCase(), text);
    }

    return entry;
}

/** Puts one attribute on the cookie, when it can be read. */
function applyAttribute(
    entry: SetCookieEntryType,
    name: string,
    text: string,
): void {
    if (name === "secure") entry.isSecure = true;
    else if (name === "httponly") entry.isHttpOnly = true;
    else if (name === "partitioned") entry.isPartitioned = true;
    else if (name === "max-age" && /^-?\d+$/.test(text)) {
        entry.maxAge = Number(text);
    } else if (name === "expires") {
        const expires = parseHttpDate(
            text.replace(/ (\d{2})-([A-Za-z]{3})-(\d{4}) /, " $1 $2 $3 "),
        );
        if (expires !== undefined) entry.expires = expires;
    } else if (name === "domain" && text !== "") {
        entry.domain = text.replace(/^\./, "").toLowerCase();
    } else if (name === "path" && text.startsWith("/")) {
        entry.path = text;
    } else if (name === "samesite") {
        const sameSite = text.toLowerCase();
        if (
            sameSite === "strict" ||
            sameSite === "lax" ||
            sameSite === "none"
        ) {
            entry.sameSite = sameSite;
        }
    }
}
