import { isEmail } from "@sgx4u/validate-toolkit";
import { toAsciiLowerCase } from "./ascii-case.util.js";

/**
 * The lowercase domain of an address `isEmail` of `@sgx4u/validate-toolkit`
 * accepts, or `undefined`.
 *
 * @example
 * readEmailDomain("User@Example.COM") // "example.com"
 */
export function readEmailDomain(text: string): string | undefined {
    if (!isEmail(text)) return undefined;

    const at = text.lastIndexOf("@");
    return toAsciiLowerCase(text.slice(at + 1));
}

/**
 * Whether `domain` or one of its parents is in `listed`.
 *
 * @example
 * matchesListedDomain("foo.example.com", new Set(["example.com"])) // true
 */
export function matchesListedDomain(
    domain: string,
    listed: Set<string>,
): boolean {
    let current = domain;
    while (true) {
        if (listed.has(current)) return true;

        const dot = current.indexOf(".");
        if (dot === -1) return false;

        current = current.slice(dot + 1);
    }
}
