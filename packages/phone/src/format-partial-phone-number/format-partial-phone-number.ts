import {
    phoneFormatByCountry,
    phoneFormatByNonGeographicCode,
    type PhoneFormatRuleType,
} from "../data/phone-number-format.data.js";
import { phoneLeadingByCountry } from "../data/phone-number-leading.data.js";
import {
    phoneCallingCodes,
    phonePlanByCountry,
    phonePlanByNonGeographicCode,
    type PhonePlanType,
} from "../data/phone-number.data.js";
import { readPhoneCharacter } from "../utils/phone-character.util.js";
import {
    addNationalPrefix,
    findFormatRegion,
    spaceInternationalGroups,
} from "../utils/phone-format.util.js";
import {
    extractCallingCode,
    toAsciiUpperCase,
} from "../utils/phone-number.util.js";
import type { FormatPartialPhoneNumberArgumentsType } from "./format-partial-phone-number.type.js";

/** No phone number is longer than this, so longer input is not grouped. */
const longestNumber = 17;

/**
 * Groups a telephone number while it is being typed.
 *
 * Call it with everything typed so far, on each key press. Text with a `+` is
 * grouped in international form once the calling code is complete. Other text
 * is grouped as `country` writes its numbers, with or without the trunk prefix,
 * such as the `0` in `020 7946`. The digits stay ungrouped when there are too
 * few of them to pick a rule, when no rule fits, or when there are more than
 * the plan allows. The result has the same digits as the text, so the number is
 * not checked: use `isPhoneNumber` for that. Empty text gives `""`.
 *
 * @example
 * formatPartialPhoneNumber({ text: "201555", country: "US" }) // "(201) 555"
 * formatPartialPhoneNumber({ text: "020794", country: "GB" }) // "020 794"
 * formatPartialPhoneNumber({ text: "+4420794" }) // "+44 20 794"
 * formatPartialPhoneNumber({ text: "20", country: "US" }) // "20"
 * @see {@link formatPhoneNumber} Writes a complete, valid number.
 * @see {@link isPhoneNumber} Reports whether the number is valid.
 */
export function formatPartialPhoneNumber(
    formatPartialPhoneNumberArguments: FormatPartialPhoneNumberArgumentsType,
): string {
    const { text, country } = formatPartialPhoneNumberArguments;
    const { plus, digits } = readTypedDigits(text);
    if (plus) return formatInternational(digits);

    const region =
        country === undefined ? undefined : toAsciiUpperCase(country);
    const plan = region === undefined ? undefined : phonePlanByCountry[region];
    if (region === undefined || plan === undefined) return digits;

    for (const prefix of listPrefixes(plan, region)) {
        if (prefix === "" || !digits.startsWith(prefix)) continue;

        const grouped = groupDigits({
            national: digits.slice(prefix.length),
            callingCode: plan.cc,
            region,
            typedPrefix: prefix,
        });
        if (grouped !== undefined) return grouped;
    }

    return (
        groupDigits({
            national: digits,
            callingCode: plan.cc,
            region,
            typedPrefix: "",
        }) ?? digits
    );
}

/**
 * The trunk prefixes a number of `region` can be typed with, longest first.
 * Belarus dials `80` before most numbers and `8` before the others.
 */
function listPrefixes(plan: PhonePlanType, region: string): string[] {
    const formatPlan = phoneFormatByCountry[findFormatRegion(plan.cc, region)];
    const rules = [formatPlan, ...(formatPlan?.formats ?? [])];
    const written = rules.map((rule) => readPrefixDigits(rule?.npRule));

    return [...new Set([...written, plan.np])].sort(
        (first, second) => second.length - first.length,
    );
}

/** The digits of the text, and whether a `+` stands before them. */
function readTypedDigits(text: string): { plus: boolean; digits: string } {
    let plus = false;
    let digits = "";
    for (let index = 0; index < text.length; index += 1) {
        const character = readPhoneCharacter(text, index);
        if (character === undefined || character === " ") continue;
        if (character !== "+") digits += character;
        else if (digits === "") plus = true;
    }

    return { plus, digits };
}

/** Writes `+`, the calling code and the rest, grouped when a rule fits. */
function formatInternational(digits: string): string {
    const extracted = extractCallingCode(digits);
    if (extracted === undefined) return `+${digits}`;

    const { cc, rest } = extracted;
    if (rest === "") return `+${cc}`;

    const grouped = groupDigits({
        national: rest,
        callingCode: cc,
        region:
            phoneCallingCodes[cc] === undefined
                ? undefined
                : findRegion(cc, rest),
        typedPrefix: undefined,
    });

    return `+${cc} ${grouped ?? rest}`;
}

/**
 * Groups a national number that may be incomplete, or gives `undefined` when
 * no rule fits. `typedPrefix` is the trunk prefix the person typed, `""` when
 * they typed none, and `undefined` for the international form.
 */
function groupDigits({
    national,
    callingCode,
    region,
    typedPrefix,
}: {
    national: string;
    callingCode: string;
    region: string | undefined;
    typedPrefix: string | undefined;
}): string | undefined {
    if (national.length < 3 || national.length > longestNumber)
        return undefined;

    const key =
        region === undefined
            ? undefined
            : findFormatRegion(callingCode, region);
    const formatPlan =
        key === undefined
            ? phoneFormatByNonGeographicCode[callingCode]
            : phoneFormatByCountry[key];
    const lengths =
        region === undefined
            ? phonePlanByNonGeographicCode[callingCode]!.lengths
            : phonePlanByCountry[region]!.lengths;
    if (formatPlan === undefined || national.length > Math.max(...lengths)) {
        return undefined;
    }

    const chosen =
        (lengths.includes(national.length)
            ? findCompleteRule(formatPlan.formats, national)
            : undefined) ??
        findStartedRule({ rules: formatPlan.formats, key, national });
    if (chosen === undefined) return undefined;

    const format = writeFormat({
        rule: chosen.rule,
        prefixRule: chosen.rule.npRule ?? formatPlan.npRule,
        typedPrefix,
    });
    if (format === undefined) return undefined;

    const grouped = fillGroups({ format, sizes: chosen.sizes, national });

    return typedPrefix === undefined
        ? spaceInternationalGroups(grouped)
        : grouped;
}

/** A format rule and the digits each of its groups holds. */
type ChosenRuleType = {
    rule: PhoneFormatRuleType;
    sizes: number[];
};

/** The rule `formatPhoneNumber` would take, when the number is complete. */
function findCompleteRule(
    rules: PhoneFormatRuleType[],
    national: string,
): ChosenRuleType | undefined {
    for (const rule of rules) {
        if (!matchesStart(national, rule.leading)) continue;
        const match = new RegExp(`^(?:${rule.pattern})$`).exec(national);
        if (match === null) continue;

        return { rule, sizes: match.slice(1).map((group) => group.length) };
    }

    return undefined;
}

/**
 * The first rule whose numbers start as these digits do and that has room for
 * them. `key` names the region the rules belong to.
 */
function findStartedRule({
    rules,
    key,
    national,
}: {
    rules: PhoneFormatRuleType[];
    key: string | undefined;
    national: string;
}): ChosenRuleType | undefined {
    const earlier = key === undefined ? undefined : phoneLeadingByCountry[key];
    for (const [index, rule] of rules.entries()) {
        const leading = earlier?.[index]?.[national.length - 3] ?? rule.leading;
        if (!matchesStart(national, leading)) continue;
        const sizes = readGroupSizes(rule, national.length);
        if (sizes !== undefined) return { rule, sizes };
    }

    return undefined;
}

/** The region of a calling code whose plan fits the digits typed so far. */
function findRegion(callingCode: string, national: string): string {
    const regions = phoneCallingCodes[callingCode]!;
    const found = regions.find((region) => {
        const { leading } = phonePlanByCountry[region]!;

        return leading !== "" && matchesStart(national, leading);
    });

    return found ?? regions[0]!;
}

/** Whether `national` starts as `pattern` says. No pattern fits every number. */
function matchesStart(national: string, pattern = ""): boolean {
    return new RegExp(`^(?:${pattern})`).test(national);
}

/**
 * The most digits each group of a rule holds, or `undefined` when the rule
 * cannot hold `length` digits.
 */
function readGroupSizes(
    rule: PhoneFormatRuleType,
    length: number,
): number[] | undefined {
    const match = new RegExp(`^(?:${rule.pattern})`).exec(
        "9".repeat(longestNumber),
    );
    if (match === null || match[0].length < length) return undefined;

    return match.slice(1).map((group) => group.length);
}

/**
 * The format of a rule with the national prefix where one belongs, or
 * `undefined` when the rule writes another prefix than the one typed.
 */
function writeFormat({
    rule,
    prefixRule,
    typedPrefix,
}: {
    rule: PhoneFormatRuleType;
    prefixRule: string | undefined;
    typedPrefix: string | undefined;
}): string | undefined {
    if (typedPrefix === undefined) return rule.intlFormat ?? rule.format;

    // A prefix rule with digits of its own, such as `0$1`, writes the prefix.
    const written = readPrefixDigits(prefixRule);
    if (typedPrefix === "") {
        return written === ""
            ? addNationalPrefix({ format: rule.format, prefixRule })
            : rule.format;
    }
    if (written !== "" && written !== typedPrefix) return undefined;

    const format = addNationalPrefix({ format: rule.format, prefixRule });

    return written === "" ? `${typedPrefix} ${format}` : format;
}

/** The digits a prefix rule writes, such as `"0"` for `(0$1)`. */
function readPrefixDigits(prefixRule = ""): string {
    return prefixRule.replace("$1", "").replace(/\D/g, "");
}

/** Puts the digits into the groups and cuts what is left of the format. */
function fillGroups({
    format,
    sizes,
    national,
}: {
    format: string;
    sizes: number[];
    national: string;
}): string {
    const template = format.replace(/\$(\d)/g, (_, group: string) =>
        "#".repeat(sizes[Number(group) - 1] ?? 0),
    );
    let result = "";
    let used = 0;
    let end = 0;
    for (; end < template.length && used < national.length; end += 1) {
        const character = template.charAt(end);
        if (character !== "#") {
            result += character;
            continue;
        }
        result += national.charAt(used);
        used += 1;
    }
    if (template.charAt(end) === ")") return `${result})`;

    // A bracket that is not closed yet is left out.
    return result.replace(/\(([^()]*)$/, "$1");
}
