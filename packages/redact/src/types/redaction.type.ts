/** A built-in kind of personal data or secret. */
export type RedactionKindType =
    | "email"
    | "creditCard"
    | "ipAddress"
    | "phoneNumber"
    | "aadhaar"
    | "pan"
    | "upiId"
    | "iban"
    | "ssn"
    | "macAddress"
    | "secret";

/** Where one value sits in a text, as `text.slice(start, end)`. */
export type RedactionRangeType = {
    /** Index of the first character of the value. */
    start: number;
    /** Index after the last character of the value. */
    end: number;
};

/** A caller's own finder for one more kind of value. */
export type RedactionDetectorType = {
    /** Name of the kind, used in its placeholders and findings. */
    kind: string;
    /** Returns where the values sit. A range outside the text is skipped. */
    find: (text: string) => RedactionRangeType[];
};

/** One replaced value, without the value itself. */
export type RedactionFindingType = RedactionRangeType & {
    /** The built-in kind, or the `kind` of a caller's detector. */
    kind: string;
    /** The text written in place of the value. */
    replacement: string;
};

/** A plain record of placeholder to original value, safe to store as JSON. */
export type RedactionVaultType = Record<string, string>;
