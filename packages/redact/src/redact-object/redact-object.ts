import { createSpanWriter, findSpans } from "../utils/redaction.util.js";
import type { RedactionDetectorType } from "../types/redaction.type.js";
import {
    isSensitiveName,
    normalizeName,
} from "../utils/sensitive-name.util.js";
import { findUrlSecretRanges } from "../utils/url.util.js";
import type {
    RedactObjectArgumentsType,
    RedactObjectFindingType,
    RedactObjectResultType,
} from "./redact-object.type.js";

/** Where a value sits: keys and indexes from the top. */
type PathType = (string | number)[];

/** What one object holds, read without trusting it. */
type ContentType =
    | { type: "value"; value: unknown }
    | { type: "list"; items: unknown[] }
    | { type: "record"; entries: [string, unknown][] };

/**
 * How far the walk of one object got, to tell whether it is part of a loop:
 * Tarjan's algorithm for strongly connected components.
 */
type VisitType = {
    /** The place of the object in the order of the walk. */
    order: number;
    /** The earliest `order` of an unfinished object it leads back to. */
    lowest: number;
    /** Whether the loop it may belong to is not fully walked. */
    isOpen: boolean;
    /** Whether it can be reached from itself. */
    isLooping: boolean;
};

// Deeper than real data, and far from the end of the call stack.
const greatestDepth = 100;
const unreadable = "[Unreadable]";

/**
 * Copies an object, such as a request or an error, with its secrets and
 * personal data hidden, before it is logged or sent to a model.
 *
 * The whole value under a secret key is hidden. A key is secret when its last
 * word is `pass` or `pwd`, as in `SMTP_PASS` or `userPass`, when it is
 * `passcode`, `password2`, `password_confirmation`,
 * `password_hash`, `db_pass`, `confirm_pass`, `pin`, `cvv`, `cvc`, `otp`,
 * `otp_code`, `auth`, `jwt`, `session`, `session_id` or an access key id or
 * signed-URL credential, or ends in `token`, `secret`, `password`, `passwd`,
 * `passphrase`, `api_key`, `signature`, `secret_key`, `secret_key_base`,
 * `access_key`, `private_key`, `encryption_key`, `signing_key`,
 * `subscription_key`, `auth_key`, `account_key`, `password_confirm`,
 * `credential`, `cookie` or `authorization`, also in the
 * plural for `secret`, `password`, `api_key`, `private_key`, `credential` and
 * `cookie`. Case, `-`, `_`, `.` and spaces do not count.
 * `null`, `undefined`, `""` and booleans stay. The same holds for
 * the value of a `[name, value]` pair in a list, of a `rawHeaders` list and
 * of a `{ name, value }` or `{ key, value }` object whose name is secret.
 * Every other string, and every key, is searched as `redactText` does. With
 * the secret kind on, URL passwords and secret parameters inside a string are
 * hidden too; a `)`, `,`, `.` or `;` before white space or the end of the
 * string is left out of them. A string that is wholly `name=value&name=value`,
 * such as a form body, is read as a query. A string is not parsed as JSON.
 * Numbers under other keys stay.
 *
 * A placeholder that a string already holds is given to no value of that
 * string. A value of another string may get it, so `restoreText` on the first
 * string then writes that value there.
 *
 * The copy holds plain data. A `Map`, `Headers`, `URLSearchParams` or
 * `FormData` becomes an object, a repeated name a list. A `Set` becomes a
 * list, a `Date` its ISO text and an `Error` an object with its `name`,
 * `message`, `stack`, `cause` and own properties. An object with `toJSON` is
 * copied from its result; an `Error` with one keeps its `name` and `stack`
 * too. A `Request` or `Response` becomes its `method` or `status`, `url` and
 * `headers`, without the body. Binary data, a `Blob` or `File` included, becomes `[Binary]`, a function
 * `[Function]`, a symbol `[Symbol]`, a reference back to a parent
 * `[Circular]`, data more than 100 levels deep `[Too deep]`, and what cannot
 * be read `[Unreadable]`. An object held in two places is copied once: both
 * places hold the same copy, and `findings` lists what is in it at the first
 * place only. An object that is part of a loop is copied at the first place,
 * and each later reference to it is `[Circular]`. `JSON.stringify` writes a
 * shared copy at each place, which can be very long when many objects share
 * others level after level. Nothing is mutated and nothing throws, except an
 * error thrown by your own `find` or `replacement`.
 *
 * @example
 * redactObject({ value: { password: "hunter2", mail: "jane@example.com" } }).value
 * // { password: "[REDACTED]", mail: "[EMAIL_1]" }
 * redactObject({ value: { url: "/cb?code=abc", retries: 2 } }).value
 * // { url: "/cb?code=[SECRET_1]", retries: 2 }
 * redactObject({ value: { licence: "X42" }, keys: ["licence"], replacement: "***" }).value
 * // { licence: "***" }
 * @see {@link redactText} Redacts one string, with the same options.
 * @see {@link redactUrl} Redacts one URL.
 * @see {@link restoreText} Puts the values of a string back.
 */
export function redactObject(
    input: RedactObjectArgumentsType,
): RedactObjectResultType {
    const { value, keys = [], replacement, vault, kinds, ...options } = input;
    const moreNames = new Set(keys.map((name) => normalizeName(name)));
    const writer = createSpanWriter({
        ...(replacement === undefined ? {} : { replacement }),
        ...(vault === undefined ? {} : { vault }),
    });
    const isFindingSecrets = kinds === undefined || kinds.includes("secret");
    const searchOptions = {
        ...options,
        ...(kinds === undefined ? {} : { kinds }),
        detectors: [
            ...(options.detectors ?? []),
            ...(isFindingSecrets ? [urlDetector] : []),
        ],
    };
    const findings: RedactObjectFindingType[] = [];
    const visits = new Map<object, VisitType>();
    // The objects being walked, the innermost last.
    const parents: VisitType[] = [];
    // Those, and the finished ones whose loop is not fully walked.
    const open: VisitType[] = [];
    let walked = 0;
    // The copy of each object, one for each way a list is read, so that an
    // object held in many places is walked once.
    const copies = new Map<object, Map<string, unknown>>();

    /** Writes a string with what is found in it hidden. */
    function redactString(text: string, path: PathType): string {
        const written = writer.write(text, findSpans(text, searchOptions));
        for (const finding of written.findings) {
            findings.push({ ...finding, path });
        }

        return written.text;
    }

    /** Hides a whole value because of the name it sits under. */
    function hide(secret: unknown, path: PathType): unknown {
        if (
            secret === undefined ||
            secret === null ||
            secret === "" ||
            typeof secret === "boolean"
        ) {
            return secret;
        }

        let substitute = "[REDACTED]";
        if (typeof replacement === "string") {
            substitute = replacement;
        } else if (replacement !== undefined && typeof secret === "string") {
            substitute = replacement("sensitiveKey", secret);
        }
        findings.push({
            kind: "sensitiveKey",
            path,
            replacement: substitute,
        });

        return substitute;
    }

    /** The redacted copy of any value. */
    function copy(source: unknown, path: PathType, name: string): unknown {
        if (typeof source === "string") return redactString(source, path);
        if (typeof source === "function") return "[Function]";
        if (typeof source === "symbol") return "[Symbol]";
        if (typeof source !== "object" || source === null) return source;
        const seen = visits.get(source);
        if (seen?.isOpen === true) {
            // It leads here and this leads back to it.
            seen.isLooping = true;
            const parent = parents.at(-1) as VisitType;
            parent.lowest = Math.min(parent.lowest, seen.order);

            return "[Circular]";
        }
        if (seen?.isLooping === true) return "[Circular]";
        if (path.length >= greatestDepth) return "[Too deep]";

        // Under `rawHeaders` or inside a list, a list can hide more.
        const context = `${normalizeName(name) === "rawheaders"} ${
            typeof path.at(-1) === "number"
        }`;
        const known = copies.get(source) ?? new Map<string, unknown>();
        if (known.has(context)) return known.get(context);

        const content = readContent(source);
        walked += 1;
        const visit: VisitType = {
            order: walked,
            lowest: walked,
            isOpen: true,
            isLooping: false,
        };
        visits.set(source, visit);
        parents.push(visit);
        open.push(visit);
        let result: unknown;
        if (content.type === "list") {
            result = copyList(content.items, path, name);
        } else if (content.type === "record") {
            result = copyRecord(content.entries, path);
        } else {
            result = copy(content.value, path, name);
        }
        parents.pop();
        closeVisit(visit);
        copies.set(source, known.set(context, result));

        return result;
    }

    /** Ends the walk of an object, and of its loop when it began there. */
    function closeVisit(visit: VisitType): void {
        if (visit.lowest < visit.order) {
            const parent = parents.at(-1) as VisitType;
            parent.lowest = Math.min(parent.lowest, visit.lowest);

            return;
        }

        const loop = open.splice(open.lastIndexOf(visit));
        for (const member of loop) {
            member.isOpen = false;
            member.isLooping ||= loop.length > 1;
        }
    }

    /** The redacted copy of a list, also of one that holds header pairs. */
    function copyList(
        items: unknown[],
        path: PathType,
        name: string,
    ): unknown[] {
        const isRawHeaders = normalizeName(name) === "rawheaders";
        const isPair =
            typeof path.at(-1) === "number" &&
            items.length === 2 &&
            isSecretName(items[0]);

        return items.map((item, index) => {
            const isHeaderValue =
                (isRawHeaders &&
                    index % 2 === 1 &&
                    isSecretName(items[index - 1])) ||
                (isPair && index === 1);

            return isHeaderValue
                ? hide(item, [...path, index])
                : copy(item, [...path, index], "");
        });
    }

    /** The redacted copy of named values. */
    function copyRecord(
        entries: [string, unknown][],
        path: PathType,
    ): Record<string, unknown> {
        const isNamedSecret = entries.some(
            ([key, item]) =>
                (key === "name" || key === "key") && isSecretName(item),
        );
        const copied = new Map<string, unknown>();
        // The last number given to a text that hides more than one key.
        const lastCounts = new Map<string, number>();
        for (const [key, item] of entries) {
            const hiddenKey = redactString(key, [...path]);
            let written = hiddenKey;
            let count = lastCounts.get(hiddenKey) ?? 1;
            while (copied.has(written)) {
                count += 1;
                written = `${hiddenKey} ${count}`;
            }
            lastCounts.set(hiddenKey, count);
            const itemPath = [...path, written];
            const isHidden =
                isSensitiveName(key, moreNames) ||
                (isNamedSecret && key === "value");
            copied.set(
                written,
                isHidden ? hide(item, itemPath) : copy(item, itemPath, key),
            );
        }

        return Object.fromEntries(copied);
    }

    /** Whether `name` is a string that names a secret. */
    function isSecretName(name: unknown): boolean {
        return typeof name === "string" && isSensitiveName(name, moreNames);
    }

    const copied = copy(value, [], "");

    return { value: copied, vault: writer.vault, findings };
}

// A form body: two or more pairs and nothing else.
const formShape = /^[^=&\s/?#]+=[^&\s]*(?:&[^=&\s]+=[^&\s]*)+$/;

/**
 * Finds URL passwords and secret parameters in the words of a string, or in
 * the whole of a form body.
 */
const urlDetector: RedactionDetectorType = {
    kind: "secret",
    find: (text) => {
        if (formShape.test(text)) {
            // A `#` in a form body does not start a fragment.
            const query = `?${text.replaceAll("#", "_")}`;

            return findUrlSecretRanges(query).map(({ start, end }) => ({
                start: start - 1,
                end: end - 1,
            }));
        }

        return [...text.matchAll(/[^\s"'<>]+/g)].flatMap((word) => {
            // A mark that ends the clause around a URL is not part of it.
            const next = text[word.index + word[0].length];
            const url =
                next === undefined || /\s/.test(next)
                    ? word[0].replace(/(?<![),.;])[),.;]+$/, "")
                    : word[0];
            // Plain checks, since a long word can hold many `?` and `//`.
            const hasParameter = /[?#]/.test(url) && url.includes("=");
            if (!hasParameter && !(url.includes("//") && url.includes("@"))) {
                return [];
            }

            return findUrlSecretRanges(url).map(({ start, end }) => ({
                start: word.index + start,
                end: word.index + end,
            }));
        });
    },
};

/** Reads an object; anything that throws gives `[Unreadable]`. */
function readContent(source: object): ContentType {
    try {
        return readKnownContent(source);
    } catch {
        return { type: "value", value: unreadable };
    }
}

/** Reads the built-in shapes, then `toJSON`, errors and own properties. */
function readKnownContent(source: object): ContentType {
    if (Array.isArray(source)) {
        return {
            type: "list",
            items: Array.from(source.keys(), (index) =>
                readProperty(source, index),
            ),
        };
    }
    const tag = Object.prototype.toString.call(source).slice(8, -1);
    const binaryTags = ["ArrayBuffer", "SharedArrayBuffer", "Blob", "File"];
    if (ArrayBuffer.isView(source) || binaryTags.includes(tag)) {
        return { type: "value", value: "[Binary]" };
    }
    if (source instanceof Date) {
        const isValid = !Number.isNaN(source.getTime());

        return {
            type: "value",
            value: isValid ? source.toISOString() : "Invalid Date",
        };
    }
    if (source instanceof RegExp) {
        return { type: "value", value: String(source) };
    }
    if (source instanceof Set) {
        return { type: "list", items: [...(source as Set<unknown>)] };
    }

    if (["Map", "Headers", "URLSearchParams", "FormData"].includes(tag)) {
        return {
            type: "record",
            entries: groupByName(source as Map<unknown, unknown>),
        };
    }
    if (tag === "String" || tag === "Number" || tag === "Boolean") {
        return { type: "value", value: source.valueOf() };
    }
    if (tag === "Request" || tag === "Response") return readMessage(source);
    const toJson: unknown = (source as { toJSON?: unknown }).toJSON;
    if (typeof toJson === "function") {
        const plain: unknown = toJson.call(source);
        if (plain !== source) {
            if (source instanceof Error) return readErrorJson(source, plain);

            // Its result is read as it is, so `toJSON` cannot chain forever.
            return typeof plain === "object" && plain !== null
                ? readProperties(plain)
                : { type: "value", value: plain };
        }
    }
    if (source instanceof Error) return readError(source);

    const content = readProperties(source);
    const isOpaque =
        tag !== "Object" &&
        content.type === "record" &&
        content.entries.length === 0;

    return isOpaque ? { type: "value", value: unreadable } : content;
}

/** What a `fetch` request or response says about itself, without the body. */
function readMessage(source: object): ContentType {
    return {
        type: "record",
        entries: ["method", "url", "status", "headers"]
            .filter((name) => name in source)
            .map((name) => [name, readProperty(source, name)]),
    };
}

/** The name, message, stack, causes and own properties of an error. */
function readError(error: Error): ContentType {
    const names = new Set([
        "name",
        "message",
        "stack",
        "cause",
        "errors",
        ...Object.keys(error),
    ]);

    return {
        type: "record",
        entries: [...names]
            .filter((name) => name in error)
            .map((name) => [name, readProperty(error, name)]),
    };
}

/**
 * What the `toJSON` of an error gives, with the error's `name` and `stack`. A
 * result that is not a plain set of properties stands for the message.
 */
function readErrorJson(error: Error, plain: unknown): ContentType {
    const given: [string, unknown][] =
        typeof plain === "object" && plain !== null && !Array.isArray(plain)
            ? Object.keys(plain).map((name) => [
                  name,
                  readProperty(plain, name),
              ])
            : [["message", plain]];
    const entries = new Map<string, unknown>([
        ["name", readProperty(error, "name")],
        ...given,
    ]);
    if (!entries.has("stack")) {
        entries.set("stack", readProperty(error, "stack"));
    }

    return { type: "record", entries: [...entries] };
}

/** The own enumerable properties, or the items of a list. */
function readProperties(source: object): ContentType {
    if (Array.isArray(source)) return readKnownContent(source);

    return {
        type: "record",
        entries: Object.keys(source).map((name) => [
            name,
            readProperty(source, name),
        ]),
    };
}

/** One property, also when its getter throws. */
function readProperty(source: object, name: string | number): unknown {
    try {
        return (source as Record<string | number, unknown>)[name];
    } catch {
        return unreadable;
    }
}

/** The entries of a map-like object, the values of one name together. */
function groupByName(source: {
    entries: () => Iterable<[unknown, unknown]>;
}): [string, unknown][] {
    const groups = new Map<string, unknown[]>();
    for (const [key, item] of source.entries()) {
        const name = String(key);
        const group = groups.get(name);
        if (group === undefined) {
            groups.set(name, [item]);
        } else {
            group.push(item);
        }
    }

    return [...groups].map(([name, items]) => [
        name,
        items.length === 1 ? items[0] : items,
    ]);
}
