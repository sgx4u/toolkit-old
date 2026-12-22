import {
    toLowerCaseIn,
    toUpperCaseIn,
    readLocale,
} from "../utils/locale.util.js";
import { toCamelCase } from "../to-camel-case/to-camel-case.js";
import { toCapitalCase } from "../to-capital-case/to-capital-case.js";
import { toConstantCase } from "../to-constant-case/to-constant-case.js";
import { toDotCase } from "../to-dot-case/to-dot-case.js";
import { toKebabCase } from "../to-kebab-case/to-kebab-case.js";
import { toNoCase } from "../to-no-case/to-no-case.js";
import { toPascalCase } from "../to-pascal-case/to-pascal-case.js";
import { toPascalSnakeCase } from "../to-pascal-snake-case/to-pascal-snake-case.js";
import { toPathCase } from "../to-path-case/to-path-case.js";
import { toSentenceCase } from "../to-sentence-case/to-sentence-case.js";
import { toSnakeCase } from "../to-snake-case/to-snake-case.js";
import { toTitleCase } from "../to-title-case/to-title-case.js";
import { toTrainCase } from "../to-train-case/to-train-case.js";
import type { ConvertCaseArgumentsType } from "./convert-case.type.js";
import type { LocaleType } from "../types/locale.type.js";
import type { TitleCaseStyleType } from "../types/title-case-style.type.js";

/**
 * Converts the text to the named case.
 *
 * The call takes one arguments object with `text` and `case`. Programming
 * cases use `keepConsecutiveUppercase` and `mergeAmbiguousCharacters`.
 * Title case uses `style` and `smallWords`. `"lower"` and `"upper"` map
 * the whole string without splitting words. An empty string stays empty.
 * Nothing throws and no input is mutated.
 *
 * @example
 * convertCase({ text: "foo bar", case: "camel" }) // "fooBar"
 * convertCase({ text: "foo bar", case: "snake" }) // "foo_bar"
 * convertCase({ text: "fooBar", case: "title" }) // "Foo Bar"
 * convertCase({ text: "I", case: "lower", locale: "tr" }) // "ı"
 * @see {@link toCamelCase} Converts to camel case.
 * @see {@link toPascalCase} Converts to pascal case.
 * @see {@link toSnakeCase} Converts to snake case.
 * @see {@link toKebabCase} Converts to kebab case.
 * @see {@link toConstantCase} Converts to constant case.
 * @see {@link toDotCase} Converts to dot case.
 * @see {@link toPathCase} Converts to path case.
 * @see {@link toTrainCase} Converts to train case.
 * @see {@link toPascalSnakeCase} Converts to pascal snake case.
 * @see {@link toTitleCase} Converts to title case.
 * @see {@link toSentenceCase} Converts to sentence case.
 * @see {@link toCapitalCase} Converts to capital case.
 * @see {@link toNoCase} Converts to space-separated lower case.
 * @see {@link splitWords} Splits the text into the words this function joins.
 */
export function convertCase(input: ConvertCaseArgumentsType): string {
    const {
        text,
        case: caseName,
        locale,
        keepConsecutiveUppercase = false,
        mergeAmbiguousCharacters = false,
        style = "capitalize-every-word",
        smallWords,
    } = input;

    if (caseName === "camel") {
        return toCamelCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "pascal") {
        return toPascalCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "snake") {
        return toSnakeCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "kebab") {
        return toKebabCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "constant") {
        return toConstantCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "dot") {
        return toDotCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "path") {
        return toPathCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "train") {
        return toTrainCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "pascal-snake") {
        return toPascalSnakeCase(
            programmingArguments({
                text,
                locale,
                keepConsecutiveUppercase,
                mergeAmbiguousCharacters,
            }),
        );
    }
    if (caseName === "sentence") {
        return locale === undefined
            ? toSentenceCase(text)
            : toSentenceCase({ text, locale });
    }
    if (caseName === "title") {
        return toTitleCase(titleArguments({ text, locale, style, smallWords }));
    }
    if (caseName === "capital") {
        return locale === undefined
            ? toCapitalCase(text)
            : toCapitalCase({ text, locale });
    }
    if (caseName === "no-case") {
        return locale === undefined
            ? toNoCase(text)
            : toNoCase({ text, locale });
    }
    if (caseName === "lower") {
        return toLowerCaseIn(text, readLocale(locale));
    }

    return toUpperCaseIn(text, readLocale(locale));
}

/** Builds programming-case arguments without setting an omitted locale. */
function programmingArguments({
    text,
    locale,
    keepConsecutiveUppercase,
    mergeAmbiguousCharacters,
}: {
    text: string;
    locale: LocaleType | undefined;
    keepConsecutiveUppercase: boolean;
    mergeAmbiguousCharacters: boolean;
}): {
    text: string;
    locale?: LocaleType;
    keepConsecutiveUppercase: boolean;
    mergeAmbiguousCharacters: boolean;
} {
    const options: {
        text: string;
        locale?: LocaleType;
        keepConsecutiveUppercase: boolean;
        mergeAmbiguousCharacters: boolean;
    } = {
        text,
        keepConsecutiveUppercase,
        mergeAmbiguousCharacters,
    };
    if (locale !== undefined) options.locale = locale;

    return options;
}

/** Builds title-case arguments without setting an omitted locale. */
function titleArguments({
    text,
    locale,
    style,
    smallWords,
}: {
    text: string;
    locale: LocaleType | undefined;
    style: TitleCaseStyleType;
    smallWords: readonly string[] | undefined;
}): {
    text: string;
    locale?: LocaleType;
    style: TitleCaseStyleType;
    smallWords?: readonly string[];
} {
    const options: {
        text: string;
        locale?: LocaleType;
        style: TitleCaseStyleType;
        smallWords?: readonly string[];
    } = { text, style };
    if (locale !== undefined) options.locale = locale;
    if (smallWords !== undefined) options.smallWords = smallWords;

    return options;
}
