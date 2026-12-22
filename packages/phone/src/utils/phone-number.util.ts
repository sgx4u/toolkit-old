import {
    phoneCallingCodes,
    phonePlanByCountry,
    phonePlanByNonGeographicCode,
    type PhonePlanType,
} from "../data/phone-number.data.js";

const patternCache = new Map<string, RegExp>();

/** A telephone number `isPhoneNumber` accepts, split for formatting. */
export type ParsedPhoneNumberType = {
    callingCode: string;
    national: string;
    region: string | undefined;
};

/**
 * Parses `text` with the same rules as `isPhoneNumber`.
 *
 * Empty text, text longer than 250 characters, an unknown country and a
 * number that `isPhoneNumber` would reject give `undefined`.
 */
export function parsePhoneNumber(
    text: string,
    country: string | undefined,
): ParsedPhoneNumberType | undefined {
    if (text.length === 0 || text.length > 250) return undefined;

    const parsed = readPhoneDigits(text);
    if (parsed === undefined) return undefined;

    const region =
        country === undefined ? undefined : toAsciiUpperCase(country);
    if (region !== undefined && phonePlanByCountry[region] === undefined) {
        return undefined;
    }
    if (!parsed.plus && region === undefined) return undefined;

    return matchPhoneNumber(parsed, region);
}

/** Digits of a phone number and whether it began with `+`. */
type PhoneDigitsType = {
    plus: boolean;
    digits: string;
};

/** Reads `+` and digits, ignoring common punctuation. Other characters fail. */
function readPhoneDigits(text: string): PhoneDigitsType | undefined {
    let plus = false;
    let digits = "";
    let seen = false;
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        const code = text.charCodeAt(index);
        if (isPhonePunctuation(character)) continue;
        if (!seen && character === "+") {
            plus = true;
            seen = true;
            continue;
        }
        if (code >= 48 && code <= 57) {
            digits += character;
            seen = true;
            continue;
        }

        return undefined;
    }

    if (digits.length === 0) return undefined;

    return { plus, digits };
}

/** Whether `character` is punctuation commonly written in phone numbers. */
function isPhonePunctuation(character: string): boolean {
    return (
        character === " " ||
        character === "(" ||
        character === ")" ||
        character === "-" ||
        character === "." ||
        character === "/"
    );
}

/** The parsed number when the digits are valid for `region`. */
function matchPhoneNumber(
    parsed: PhoneDigitsType,
    region: string | undefined,
): ParsedPhoneNumberType | undefined {
    const parsedNumber = splitPhoneNumber(parsed, region);
    if (parsedNumber === undefined) return undefined;

    const national = extractNationalNumber(
        parsedNumber.nationalSource,
        parsedNumber.parsePlan,
    );
    if (national.length < 2 || national.length > 17) return undefined;

    const regions = phoneCallingCodes[parsedNumber.callingCode];
    if (regions !== undefined) {
        const exact = regionForNationalNumber(
            parsedNumber.callingCode,
            national,
            parsedNumber.defaultRegion ?? regions[0],
        );
        const matchedRegion =
            exact ?? parsedNumber.defaultRegion ?? regions[0]!;
        const plan = phonePlanByCountry[matchedRegion];
        if (plan === undefined) return undefined;
        if (!matchesPlan(national, plan)) return undefined;

        return {
            callingCode: parsedNumber.callingCode,
            national,
            region: matchedRegion,
        };
    }

    if (!matchesPlan(national, parsedNumber.parsePlan)) return undefined;

    return {
        callingCode: parsedNumber.callingCode,
        national,
        region: undefined,
    };
}

/** Calling code, remaining digits and the plan used to strip a prefix. */
type SplitPhoneType = {
    callingCode: string;
    nationalSource: string;
    parsePlan: PhonePlanType;
    defaultRegion: string | undefined;
};

/** Splits international or national digits into a calling code and a body. */
function splitPhoneNumber(
    parsed: PhoneDigitsType,
    region: string | undefined,
): SplitPhoneType | undefined {
    if (parsed.plus) {
        const extracted = extractCallingCode(parsed.digits);
        if (extracted === undefined) return undefined;
        const parsePlan = planForCallingCode(extracted.cc);
        if (parsePlan === undefined) return undefined;

        return {
            callingCode: extracted.cc,
            nationalSource: extracted.rest,
            parsePlan,
            defaultRegion: undefined,
        };
    }

    if (region === undefined) return undefined;
    const plan = phonePlanByCountry[region];
    if (plan === undefined) return undefined;

    const international = readInternationalWithoutPlus(parsed.digits, plan);
    if (international !== undefined) return international;

    return {
        callingCode: plan.cc,
        nationalSource: parsed.digits,
        parsePlan: plan,
        defaultRegion: region,
    };
}

/**
 * Reads an international number written with the country's IDD prefix or
 * with the calling code and no `+`.
 */
function readInternationalWithoutPlus(
    digits: string,
    plan: PhonePlanType,
): SplitPhoneType | undefined {
    if (plan.idd !== "") {
        const idd = matchPrefix(digits, plan.idd);
        if (idd !== undefined) {
            const rest = digits.slice(idd.text.length);
            if (rest.length > 0 && rest.charAt(0) !== "0") {
                const extracted = extractCallingCode(rest);
                if (extracted !== undefined) {
                    const parsePlan = planForCallingCode(extracted.cc);
                    if (parsePlan !== undefined) {
                        return {
                            callingCode: extracted.cc,
                            nationalSource: extracted.rest,
                            parsePlan,
                            defaultRegion: undefined,
                        };
                    }
                }
            }
        }
    }

    if (!digits.startsWith(plan.cc)) return undefined;

    const shorter = digits.slice(plan.cc.length);
    const fullNational = extractNationalNumber(digits, plan);
    const shortNational = extractNationalNumber(shorter, plan);
    if (
        (!matchesEntirely(fullNational, plan.pattern) &&
            matchesEntirely(shortNational, plan.pattern)) ||
        isTooLong(fullNational, plan)
    ) {
        const parsePlan = planForCallingCode(plan.cc);
        if (parsePlan === undefined) return undefined;

        return {
            callingCode: plan.cc,
            nationalSource: shorter,
            parsePlan,
            defaultRegion: undefined,
        };
    }

    return undefined;
}

/** The calling code at the start of international digits. */
function extractCallingCode(
    digits: string,
): { cc: string; rest: string } | undefined {
    if (digits.charAt(0) === "0") return undefined;

    for (let length = 1; length <= 3 && length <= digits.length; length += 1) {
        const cc = digits.slice(0, length);
        if (
            phoneCallingCodes[cc] !== undefined ||
            phonePlanByNonGeographicCode[cc] !== undefined
        ) {
            return { cc, rest: digits.slice(length) };
        }
    }

    return undefined;
}

/** The numbering plan of a calling code's main region, or a non-geographic plan. */
function planForCallingCode(cc: string): PhonePlanType | undefined {
    const regions = phoneCallingCodes[cc];
    if (regions !== undefined) return phonePlanByCountry[regions[0]!];

    return phonePlanByNonGeographicCode[cc];
}

/** Strips a national prefix or applies a transform rule when that leaves a possible number. */
function extractNationalNumber(digits: string, plan: PhonePlanType): string {
    const stripped = stripNationalPrefix(digits, plan);
    if (stripped === digits) return digits;
    if (
        matchesEntirely(digits, plan.pattern) &&
        !matchesEntirely(stripped, plan.pattern)
    ) {
        return digits;
    }
    if (plan.lengths.length > 0 && !isPossibleLength(stripped, plan)) {
        return digits;
    }
    if (stripped.length < 2) return digits;

    return stripped;
}

/** Removes or rewrites a national prefix according to the plan. */
function stripNationalPrefix(digits: string, plan: PhonePlanType): string {
    const prefix = plan.npfp !== "" ? plan.npfp : plan.np;
    if (prefix === "") return digits;

    const match = matchPrefix(digits, prefix);
    if (match === undefined) return digits;

    const captured = match.groups;
    const hasCaptured =
        captured !== undefined && captured[captured.length - 1] !== undefined;
    if (plan.nptr !== "" && hasCaptured) {
        return digits.replace(prefixPattern(prefix), plan.nptr);
    }

    return digits.slice(match.text.length);
}

/** A prefix match at the start of `digits`. */
type PrefixMatchType = {
    text: string;
    groups: (string | undefined)[] | undefined;
};

/** Matches `pattern` at the start of `digits`. */
function matchPrefix(
    digits: string,
    pattern: string,
): PrefixMatchType | undefined {
    const match = prefixPattern(pattern).exec(digits);
    if (match === null) return undefined;

    return { text: match[0], groups: match.slice(1) };
}

/** Whether `national` has a possible length in this plan or a sibling region. */
function isPossibleLength(national: string, plan: PhonePlanType): boolean {
    if (plan.lengths.length === 0) return true;
    if (plan.lengths.includes(national.length)) return true;

    const regions = phoneCallingCodes[plan.cc] ?? [];
    for (const region of regions) {
        const sibling = phonePlanByCountry[region];
        if (
            sibling !== undefined &&
            sibling.lengths.includes(national.length)
        ) {
            return true;
        }
    }

    return false;
}

/** Whether `national` is longer than every possible length of `plan`. */
function isTooLong(national: string, plan: PhonePlanType): boolean {
    if (plan.lengths.length === 0) return national.length > 17;

    return national.length > plan.lengths[plan.lengths.length - 1]!;
}

/**
 * The region a national number belongs to when several share a calling code.
 * Leading-digit patterns win; otherwise the first region whose types match.
 */
function regionForNationalNumber(
    callingCode: string,
    national: string,
    fallback: string | undefined,
): string | undefined {
    const regions = phoneCallingCodes[callingCode];
    if (regions === undefined) return undefined;
    if (regions.length === 1) return regions[0];

    for (const region of regions) {
        const plan = phonePlanByCountry[region];
        if (plan === undefined) continue;
        if (plan.leading !== "") {
            if (national.search(prefixless(plan.leading)) === 0) return region;
        } else if (matchesPlan(national, plan)) {
            return region;
        }
    }

    return fallback;
}

/** Whether `national` matches the general pattern and one type pattern. */
function matchesPlan(national: string, plan: PhonePlanType): boolean {
    if (!matchesEntirely(national, plan.pattern)) return false;
    if (plan.types.length === 0) return true;

    for (const type of plan.types) {
        const pattern = type[0];
        const lengths = type[1];
        if (lengths !== undefined && !lengths.includes(national.length)) {
            continue;
        }
        if (matchesEntirely(national, pattern)) return true;
    }

    return false;
}

/** Whether `text` matches `pattern` from start to end. */
function matchesEntirely(text: string, pattern: string): boolean {
    return compiled(`^(?:${pattern})$`).test(text);
}

/** A start-anchored pattern. */
function prefixPattern(pattern: string): RegExp {
    return compiled(`^(?:${pattern})`);
}

/** A pattern used with `search`, without forcing a start anchor. */
function prefixless(pattern: string): RegExp {
    return compiled(pattern);
}

/** Compiles `pattern` once. */
function compiled(pattern: string): RegExp {
    const cached = patternCache.get(pattern);
    if (cached !== undefined) return cached;

    const created = new RegExp(pattern);
    patternCache.set(pattern, created);
    return created;
}

/**
 * Upper-cases `a` through `z` and leaves every other character as it is.
 *
 * `toUpperCase` also turns `ſ` into `S` and `ı` into `I`, so a code checked
 * after it would accept letters that are not in the code.
 *
 * @example
 * toAsciiUpperCase("gb82") // "GB82"
 */
function toAsciiUpperCase(text: string): string {
    let result = "";
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        result +=
            code >= 97 && code <= 122
                ? String.fromCharCode(code - 32)
                : text.charAt(index);
    }

    return result;
}
