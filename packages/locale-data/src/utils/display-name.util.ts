/** What `findDisplayName` is asked for. */
export type DisplayNameArgumentsType = {
    /** The function a caller used, for the error message. */
    functionName: string;
    /** The kind of code. */
    type: "region" | "currency" | "language";
    /** A code `Intl.DisplayNames` reads. */
    code: string;
    /** A BCP 47 locale, or `undefined` for the English name of the data. */
    locale: string | undefined;
};

/** `tl` and `tw`, which `Intl` names "Filipino" and "Akan". */
const readAsAnother: ReadonlySet<string> = new Set(["tl", "tw"]);

/**
 * The name of a code in a locale from `Intl.DisplayNames`, or `undefined`
 * when there is no locale, the runtime has no name in it, or it names the code
 * as another language.
 */
export function findDisplayName(
    displayNameArguments: DisplayNameArgumentsType,
): string | undefined {
    const { functionName, type, code, locale } = displayNameArguments;
    if (locale === undefined || !isLocaleSupported(functionName, locale)) {
        return undefined;
    }

    if (type === "language" && readAsAnother.has(code)) return undefined;

    return new Intl.DisplayNames(locale, { type, fallback: "none" }).of(code);
}

/**
 * Whether the runtime has names in a locale. `Intl` would answer in the
 * language of the computer for one it does not have.
 */
function isLocaleSupported(functionName: string, locale: string): boolean {
    try {
        return Intl.DisplayNames.supportedLocalesOf(locale).length > 0;
    } catch {
        throw new RangeError(
            `${functionName}: locale must be a BCP 47 locale, received ${locale}`,
        );
    }
}
