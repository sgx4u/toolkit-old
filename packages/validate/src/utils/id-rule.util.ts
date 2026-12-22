import type { IdCheckStepType, IdRuleType } from "../data/id-rule.type.js";
import { isCompactDate } from "./birth-date.util.js";
import { mod97, passesLuhn } from "./checksum.util.js";
import { compactId, stripIdPrefix } from "./id-compact.util.js";
import { passesMod1110 } from "./mod11-10.util.js";
import { passesVerhoeff } from "./verhoeff.util.js";
import { weightedSum } from "./weighted-sum.util.js";

/**
 * Reports whether `text` passes any rule of `rules`.
 *
 * @example
 * matchesIdRules(undefined, "1") // false
 */
export function matchesIdRules(
    rules: readonly IdRuleType[] | undefined,
    text: string,
): boolean {
    if (rules === undefined) return false;
    for (const rule of rules) {
        if (matchesIdRule(rule, text)) return true;
    }

    return false;
}

/** Reports whether `text` passes one rule. */
function matchesIdRule(rule: IdRuleType, text: string): boolean {
    const stripped = stripIdPrefix(
        compactId(text, rule.separators),
        rule.prefixes,
    );
    const compact =
        rule.prepare === undefined ? stripped : rule.prepare(stripped);
    if (!rule.pattern.test(compact)) return false;
    if (rule.steps !== undefined) {
        for (const step of rule.steps) {
            if (!passesStep(compact, step)) return false;
        }
    }
    if (rule.extra !== undefined && !rule.extra(compact)) return false;

    return true;
}

/** Runs one check-digit or birth-date step. */
function passesStep(value: string, step: IdCheckStepType): boolean {
    if (step.kind === "luhn") {
        return passesLuhnAlphabet(value, step.alphabet ?? "0123456789");
    }
    if (step.kind === "verhoeff") return passesVerhoeff(value);
    if (step.kind === "mod97") return mod97(value) === (step.expect ?? 1);
    if (step.kind === "mod11-10") return passesMod1110(value);
    if (step.kind === "birth-date") {
        const width =
            step.format === "yyyymmdd" ? 8 : step.format === "ddmmyyy" ? 7 : 6;
        return isCompactDate(
            value.slice(step.start, step.start + width),
            step.format,
            step.before === true,
        );
    }

    return passesWeighted(value, step);
}

/** Runs a weighted-sum step. */
function passesWeighted(
    value: string,
    step: Extract<IdCheckStepType, { kind: "weighted" }>,
): boolean {
    const from = step.from ?? 0;
    const to = step.to ?? value.length;
    let slice = value.slice(from, to);
    if (step.skip !== undefined) {
        slice =
            slice.slice(0, step.skip - from) +
            slice.slice(step.skip - from + 1);
    }
    const remainder = weightedSum(slice, {
        weights: step.weights,
        modulus: step.modulus,
        ...(step.alphabet === undefined ? {} : { alphabet: step.alphabet }),
        ...(step.reverse === undefined ? {} : { reverse: step.reverse }),
        ...(step.sumByDigit === undefined
            ? {}
            : { sumByDigit: step.sumByDigit }),
    });
    if (step.checkIndex === undefined) {
        return remainder === (step.expect ?? 0);
    }

    const mapped =
        step.complement === true
            ? (step.modulus - remainder) % step.modulus
            : remainder;
    const expected =
        step.map === undefined
            ? String(mapped)
            : (step.map.charAt(mapped) ?? "");
    return value.charAt(step.checkIndex) === expected;
}

/** Luhn as stdnum runs it: doubled values above 9 lose 9, even for letters. */
function passesLuhnAlphabet(value: string, alphabet: string): boolean {
    if (alphabet === "0123456789") return passesLuhn(value);
    const parity = value.length % 2;
    let sum = 0;
    for (let index = 0; index < value.length; index += 1) {
        let digit = alphabet.indexOf(value.charAt(index));
        if (digit < 0) return false;
        if (index % 2 === parity) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
    }

    return sum % 10 === 0;
}
