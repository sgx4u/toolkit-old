import {
    alternativePlurals,
    compoundEndings,
    compoundLookalikes,
    irregularPlurals,
    manCompoundExpression,
    singularsEndingInE,
    singularsEndingInHardCh,
    singularsEndingInS,
    singularsEndingInU,
    spokenAcronyms,
    uncountableWords,
    vowelAcronyms,
} from "../data/inflection.data.js";
import { foldText } from "./folding.util.js";

const uncountableSet = /* @__PURE__ */ new Set(uncountableWords);
const singularToPlural = /* @__PURE__ */ new Map(
    /* @__PURE__ */ Object.entries(irregularPlurals),
);
const pluralToSingular = /* @__PURE__ */ (() =>
    new Map([
        ...Object.entries(irregularPlurals).map(
            ([singular, plural]) => [plural, singular] as const,
        ),
        ...Object.entries(alternativePlurals),
    ]))();
const compoundLookalikeSet = /* @__PURE__ */ new Set(compoundLookalikes);
const singularInSSet = /* @__PURE__ */ new Set(singularsEndingInS);
const singularInESet = /* @__PURE__ */ new Set(singularsEndingInE);
const singularInUSet = /* @__PURE__ */ new Set(singularsEndingInU);
const hardChSet = /* @__PURE__ */ new Set(singularsEndingInHardCh);
const possessiveExpression = /['’]s$/iu;
const sibilantExpression = /(?:s|x|z|ch|sh)$/u;
const consonantYExpression = /(?:[^aeiou]|qu)y$/u;
const headCompoundTails = ["-in-law", "-in-chief", "-at-law"];
const headCompounds = /^(?:passers?-by|runners?-up|hangers?-on|lookers?-on)$/u;
const vowelAcronymSet = /* @__PURE__ */ new Set(vowelAcronyms);
const spokenAcronymSet = /* @__PURE__ */ new Set(spokenAcronyms);

/** What can follow a word: spaces and sentence punctuation. */
const trailingExpression = /[\s.,;:!?…"'”’)\]}]/u;

/** The ` of ` of a phrase such as `cup of coffee`. */
const ofExpression = /(?<=\S)\s+of\s+(?=\S)/iu;

/**
 * `glass`, `analysis`, `status`, `radius`, `nucleus`, `arthritis`,
 * `metropolis`, `serious`, and three-letter words such as `yes`.
 */
const singularInSExpression =
    /(?:ss|sis|itis|polis|[^aou]us|[ieu]ous|^[^aeiou][aeiou]s)$/u;

/**
 * Plurals of nouns in `-sis`, such as `analyses`, `mitoses` and `nemeses`,
 * matched by the letters before `ses`. `bases`, `doses` and `noses` are not
 * matched.
 */
const sisPluralExpression =
    /(?:ly|the|gno|mpha|cri|oa|ia|sta|ecta|enta|phy|sep|stal|lep|skep|ellip|synop|cathar|kathar|exege|sege|neme|mime|cente|ure|uen|uxe|mne|eme|(?<!pe)kine|phore|phere|pare|poie|gene|pede|ecdy|copre|diere|aere|hystere|cye|che|^noe|phthi|(?<!^c)op|cirrho|necro|neuro|fibro|sclero|oporo|psycho|thrombo|symbio|morpho|^osmo|hypno|culo|io|eo|cyto|yto|ico|yco|rco|cco|aco|ido|idro|ydro|rdo|pto|pty|ito|eto|ato|teno|sto|stomo|ymo|emo|imo|smo|mmo|cyano|ano|ono|cino|chino|amino|kalo|kylo|chylo|ypho|spiro|uoro|uro|yro|dero|ntho|cho|myo|ipo|nulo|llo|ilo|loro|cyclo|thro|tero|hyo|phro|etro|ycno|ykno)ses$/u;

/**
 * `caches` and `headaches`, whose singular keeps the `e`. `beaches` has a vowel
 * before `a`.
 */
const achePluralExpression = /(?:^|[^aeiou])aches$/u;

/**
 * Plurals that add `es`: `glasses`, `wishes`, `boxes`, `waltzes`, `churches`,
 * `viruses`, `cargoes`.
 */
const addedEsExpression =
    /(?:ss|sh|x|tz|zz|ch|itis|polis|[ieu]ous|[^aeou]us|[^aeiou]o)es$/u;

/**
 * Words that start with a vowel letter and a "you" or "w" sound, including
 * lower-case initialisms such as `url`. A word in `uni` is read as `un` and a
 * word in `i` where its next letters say so, as in `unimportant`.
 */
const consonantSoundExpression =
    /^(?:eu|ewe|ubiq|ubiet|ufo|uig|uint(?!e)|uk|ugand|ulysses|unanim|unary|unesco|uni(?!de|dio|g(?!ram)|ll|m(?!od|ol)|n(?!om|uc)|ron|ssu|tem)|ur[aeiou]|url|us[aeu]|using|usb|usda|ut[eio]|utah|uu|uv[aeu]|(?:ui|us|uv)(?![a-z])|ouija|once|one(?![a-z])|oneself|oneness|onesie|onetime)/u;

/**
 * Words that start with a consonant letter and a vowel sound: a silent `h`,
 * an initialism such as `html`, or `x` read as a letter in `Xbox`.
 */
const vowelSoundExpression =
    /^(?:heir|honest|honor|honour|hour|hors[ -]d|html|http|x[^aeiouy])/u;

/** Words in `eu` that start with a vowel sound. */
const euVowelSoundExpression = /^euler/u;

/**
 * English indefinite article for `word`.
 *
 * The choice follows pronunciation: silent `h`, a leading "you" sound,
 * digit words, and initialisms. `FBI` takes `an` because the letter name
 * starts with a vowel sound. `unicorn` takes `a`. Capitals are read letter by
 * letter, except a known acronym that is said as a word, such as `NASA`.
 */
export function englishArticle(word: string): string {
    const spoken = dropLeadingNonLetters(foldText(word));
    if (spoken.length > 0 && isDigit(spoken.charAt(0))) {
        return startsWithVowelNumber(spoken) ? "an" : "a";
    }

    const first = firstLetterRun(spoken);
    const isSpelledOut =
        (/^[A-Za-z]$/u.test(first) || /^[A-Z][A-Z\d]+$/u.test(first)) &&
        first !== "ONE" &&
        !spokenAcronymSet.has(first);
    if (isSpelledOut) return /^[AEFHILMNORSX]/iu.test(first) ? "an" : "a";

    const lower = spoken.toLowerCase().normalize("NFD");
    if (
        vowelSoundExpression.test(lower) ||
        euVowelSoundExpression.test(lower)
    ) {
        return "an";
    }
    if (consonantSoundExpression.test(lower)) return "a";

    return /^[aeiou]/u.test(lower) ? "an" : "a";
}

/**
 * The singular form of `word`, keeping the caller's casing. A possessive
 * such as `child's` stays. In a phrase the last word is read, or the word
 * before ` of `. Spaces and punctuation after
 * the noun are kept.
 */
export function singularForm(word: string): string {
    const rest = splitRest(word);
    if (rest !== undefined) return singularForm(rest.noun) + rest.rest;

    const phrase = splitPhrase(word);
    if (phrase !== undefined) return phrase.head + singularForm(phrase.last);

    const compound = splitHeadCompound(word);
    if (compound !== undefined) {
        return singularForm(compound.head) + compound.tail;
    }

    return matchCase({ original: word, replacement: toSingularLower(word) });
}

/**
 * The plural form of `word`, keeping the caller's casing.
 *
 * The word is reduced to a singular first, so a plural input is not
 * pluralized twice. A second plural such as `cacti` stays. In a phrase the
 * last word is read, or the word before ` of `. Spaces and punctuation after
 * the noun are kept.
 */
export function pluralForm(word: string): string {
    const rest = splitRest(word);
    if (rest !== undefined) return pluralForm(rest.noun) + rest.rest;

    const phrase = splitPhrase(word);
    if (phrase !== undefined) return phrase.head + pluralForm(phrase.last);

    if (Object.hasOwn(alternativePlurals, word.toLowerCase())) {
        return word;
    }

    const compound = splitHeadCompound(word);
    if (compound !== undefined) {
        return pluralForm(compound.head) + compound.tail;
    }

    const singular = toSingularLower(word);
    if (isAcronym(word) && singular === word.toLowerCase()) {
        return `${word}${/[SXZ]$/u.test(word) ? "es" : "s"}`;
    }

    return matchCase({
        original: word,
        replacement: toPluralLower(singular),
    });
}

/**
 * Splits off what follows the noun that is inflected: ` of ` and the words
 * after it, or else spaces and punctuation at the end. The dot of an
 * abbreviation such as `Ph.D.` stays on the noun.
 */
function splitRest(word: string): { noun: string; rest: string } | undefined {
    let end = ofExpression.exec(word)?.index;
    if (end === undefined) {
        end = word.length;
        while (end > 0 && trailingExpression.test(word.charAt(end - 1))) {
            end -= 1;
        }
        const last = word.slice(word.lastIndexOf(" ", end - 1) + 1, end);
        if (word.charAt(end) === "." && last.includes(".")) return undefined;
    }
    if (end === word.length) return undefined;

    return { noun: word.slice(0, end), rest: word.slice(end) };
}

/**
 * Splits a phrase before its last word. A phrase that is itself a lookalike
 * of a compound, such as `still life`, is read whole.
 */
function splitPhrase(word: string): { head: string; last: string } | undefined {
    const match = /(?<=\s)\S+$/u.exec(word);
    const lower = word.toLowerCase();
    const isLookalike =
        compoundLookalikeSet.has(lower) ||
        compoundLookalikeSet.has(lower.replace(/s$/u, ""));
    if (match === null || isLookalike) return undefined;

    return { head: word.slice(0, match.index), last: match[0] };
}

/**
 * Splits a compound whose first word takes the plural, such as
 * `mother-in-law` or `passer-by`.
 */
function splitHeadCompound(
    word: string,
): { head: string; tail: string } | undefined {
    const lower = word.toLowerCase();
    let end = lower.length;
    let tail: string | undefined;
    // A loop, so that a long run of tails cannot overflow the call stack.
    do {
        tail = headCompoundTails.find(
            (ending) => end > ending.length && lower.endsWith(ending, end),
        );
        end -= tail?.length ?? 0;
    } while (tail !== undefined);
    if (end === lower.length && headCompounds.test(lower)) {
        end = lower.lastIndexOf("-");
    }
    if (end === lower.length) return undefined;

    return { head: word.slice(0, end), tail: word.slice(end) };
}

/**
 * Whether `word` is an acronym in capitals, which takes a small `s`: a word
 * with a digit or without a vowel, such as `MP3` or `PDF`, or a known one
 * such as `API`. Another word in capitals is read as a shouted word.
 */
function isAcronym(word: string): boolean {
    if (!/^[A-Z][A-Z\d]+$/u.test(word)) return false;

    return /\d|^[^AEIOUY]+$/u.test(word) || vowelAcronymSet.has(word);
}

/**
 * Keeps the part of `original` that the inflection did not change.
 *
 * `iPhone` becomes `iPhones`. A word in capitals stays in capitals.
 */
function matchCase({
    original,
    replacement,
}: {
    original: string;
    replacement: string;
}): string {
    if (original === original.toUpperCase() && /[A-Z]/u.test(original)) {
        return replacement.toUpperCase();
    }

    let kept = "";
    let matched = 0;
    for (const character of original) {
        const lower = character.toLowerCase();
        if (!replacement.startsWith(lower, matched)) break;

        kept += character;
        matched += lower.length;
    }

    return kept + replacement.slice(matched);
}

/** Lowercase singular form, or the word itself when it is already singular. */
function toSingularLower(word: string): string {
    const lower = word.toLowerCase();
    if (uncountableSet.has(lower) || singularToPlural.has(lower)) return lower;
    // The `s` of `child's` is not a plural ending.
    if (possessiveExpression.test(lower)) return lower;
    // The small `s` of `MCUs` or `OSes` marks a plural, whatever precedes it.
    const acronym = /^([A-Z][A-Z\d]*[A-Z\d])(?:s|(?<=[SXZ])es)$/u.exec(
        word,
    )?.[1];
    if (acronym !== undefined) return acronym.toLowerCase();

    const irregular = pluralToSingular.get(lower);
    if (irregular !== undefined) return irregular;
    if (findCompoundEnding({ word: lower, form: "singular" }) !== undefined) {
        return lower;
    }

    const pluralEnding = findCompoundEnding({ word: lower, form: "plural" });
    if (pluralEnding !== undefined) {
        return `${lower.slice(0, -irregularPlural(pluralEnding).length)}${pluralEnding}`;
    }

    if (!lower.endsWith("s") || lower.length < 3) return lower;
    if (singularInSSet.has(lower)) return lower;

    const withoutS = lower.slice(0, -1);
    // The last part of `walkie-talkie` is looked up.
    const lastPart = withoutS.slice(withoutS.lastIndexOf("-") + 1);
    if (singularInESet.has(lastPart) || singularInUSet.has(withoutS)) {
        return withoutS;
    }

    if (singularInSExpression.test(lower)) return lower;
    if (/(?:[^aeiou]|qu)ies$/u.test(lower) && lower.length > 4) {
        return `${lower.slice(0, -3)}y`;
    }

    const withoutEs = lower.slice(0, -2);
    // Before the `-sis` rule, so that `biases` gives `bias`.
    if (lower.endsWith("es") && singularInSSet.has(withoutEs)) return withoutEs;
    if (sisPluralExpression.test(lower)) return `${lower.slice(0, -2)}is`;
    if (addedEsExpression.test(lower) && !achePluralExpression.test(lower)) {
        return withoutEs;
    }

    return withoutS;
}

/**
 * The irregular noun that ends a compound: `man` for `fireman` and `firemen`.
 */
function findCompoundEnding({
    word,
    form,
}: {
    word: string;
    form: "plural" | "singular";
}): string | undefined {
    if (compoundLookalikeSet.has(word)) return undefined;
    if (
        word.endsWith(form === "singular" ? "man" : "men") &&
        manCompoundExpression.test(word)
    ) {
        return "man";
    }

    return compoundEndings.find((singular) =>
        word.endsWith(
            form === "singular" ? singular : irregularPlural(singular),
        ),
    );
}

/** The plural of an irregular singular noun. */
function irregularPlural(singular: string): string {
    return irregularPlurals[singular] as string;
}

/** Lowercase plural form of a singular word. */
function toPluralLower(singular: string): string {
    // A text of punctuation alone has no noun.
    if (singular === "" || uncountableSet.has(singular)) return singular;
    if (possessiveExpression.test(singular)) return singular;
    if (hardChSet.has(singular)) return `${singular}s`;

    const irregular = singularToPlural.get(singular);
    if (irregular !== undefined) return irregular;

    const ending = findCompoundEnding({ word: singular, form: "singular" });
    if (ending !== undefined) {
        return `${singular.slice(0, -ending.length)}${irregularPlural(ending)}`;
    }

    if (singular.endsWith("sis") && singular.length > 3) {
        return `${singular.slice(0, -2)}es`;
    }
    if (consonantYExpression.test(singular)) {
        return `${singular.slice(0, -1)}ies`;
    }

    if (sibilantExpression.test(singular)) return `${singular}es`;

    return `${singular}s`;
}

/** Drops leading characters that are not a letter or a digit. */
function dropLeadingNonLetters(word: string): string {
    let index = 0;
    while (index < word.length) {
        const character = word.charAt(index);
        if (/\p{L}|\p{N}/u.test(character)) break;
        index += 1;
    }

    return word.slice(index);
}

/** The first run of letters and digits, or `""` when there is none. */
function firstLetterRun(text: string): string {
    let end = 0;
    while (end < text.length && /[\p{L}\p{N}]/u.test(text.charAt(end))) {
        end += 1;
    }

    return text.slice(0, end);
}

/** Whether a number is read as "eight…", "eleven…" or "eighteen…". */
function startsWithVowelNumber(text: string): boolean {
    let end = 0;
    while (end < text.length) {
        const character = text.charAt(end);
        if (isDigit(character) || character === ",") {
            end += 1;
            continue;
        }

        break;
    }

    const whole = text.slice(0, end);
    if (whole.startsWith("8")) return true;
    if (!/^1,?[18]/u.test(whole)) return false;

    let digits = 0;
    for (let index = 0; index < whole.length; index += 1) {
        if (isDigit(whole.charAt(index))) digits += 1;
    }

    return digits % 3 === 2 || (digits === 4 && !whole.includes(","));
}

/** Whether `character` is an ASCII digit. */
function isDigit(character: string): boolean {
    return character >= "0" && character <= "9";
}
