import { createSpanWriter, findSpans } from "../utils/redaction.util.js";
import type {
    RedactTextArgumentsType,
    RedactTextResultType,
} from "./redact-text.type.js";

/**
 * Replaces personal data and secrets in text with placeholders that
 * `restoreText` can turn back.
 *
 * The call takes the bare text or one arguments object. The built-in kinds
 * are email addresses, payment card numbers, IP addresses, phone numbers,
 * Aadhaar numbers, PANs, UPI IDs, IBANs, US Social Security numbers written
 * in three groups, MAC addresses and the secrets `redactSecrets` finds. An
 * email address may have its `@` written as `%40`, as in a URL. An
 * address may hold letters with accents or of other alphabets, also in its
 * domain; letters written right before one with no space are hidden with it,
 * and a domain in another alphabet is read up to white space, punctuation or
 * the end of the text. A card number written without separators counts only
 * when it starts with 2 to 6. An IPv6 address needs at least three groups, or
 * two with a digit, so `::1` is not found. A value right
 * after an escape such as `\n` or `%3D` is found. A
 * no-break space counts as a space. With the secret kind on, the
 * `name@host` or `password@host` of a URL is not read as an address. The same value gets the
 * same placeholder. Of values that overlap, the earliest, then the longest,
 * is replaced whole; one that runs past it is replaced from where it ends, so
 * no part of either stays. A phone number without `+` is found only for
 * the countries in `phoneCountries`, and not in a date, a time, a version, an
 * IP address, a decimal, an amount or a reference number. Any `name@word` without a dot after the
 * `@` counts as a UPI ID. Text with nothing to hide comes back as it is. The
 * input text and vault are not changed. An error thrown by your own `find`
 * or `replacement` is not caught.
 *
 * @example
 * redactText("Mail jane@example.com").text // "Mail [EMAIL_1]"
 * redactText("jane@example.com").vault // { "[EMAIL_1]": "jane@example.com" }
 * redactText({ text: "Call 98765 43210", phoneCountries: ["IN"] }).text
 * // "Call [PHONE_NUMBER_1]"
 * redactText({ text: "PAN AAPPV8261K", replacement: "***" }).text // "PAN ***"
 * redactText("IBAN GB82 WEST 1234 5698 7654 32").text // "IBAN [IBAN_1]"
 * @see {@link restoreText} Puts the values back.
 * @see {@link createRedactionStream} Redacts text that arrives in chunks.
 * @see {@link redactSecrets} Removes only keys and tokens.
 * @see {@link redactObject} Redacts every string of an object.
 */
export function redactText(
    input: string | RedactTextArgumentsType,
): RedactTextResultType {
    const options: RedactTextArgumentsType =
        typeof input === "string" ? { text: input } : input;
    const writer = createSpanWriter(options);
    const { text, findings } = writer.write(
        options.text,
        findSpans(options.text, options),
    );

    return { text, vault: writer.vault, findings };
}
