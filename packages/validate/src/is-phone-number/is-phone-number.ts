import { readTextArguments } from "../utils/arguments.util.js";
import { parsePhoneNumber } from "../utils/phone-number.util.js";
import type { IsPhoneNumberArgumentsType } from "./is-phone-number.type.js";

/**
 * Reports whether text is a telephone number in a country's numbering plan.
 *
 * The call takes the text itself or one arguments object. Spaces, dots,
 * slashes, hyphens and parentheses are ignored. With `country`, a national
 * number is accepted with or without the trunk prefix, and so is an
 * international number written with `+` or that country's international
 * dialling prefix. A valid number of another region that shares the calling
 * code also gives `true`, matching libphonenumber's `isValidNumber`. Without
 * `country`, only the `+` form is accepted. An unknown country, empty text,
 * text longer than 250 characters and a number that matches no type pattern
 * give `false`. Nothing throws and
 * no input is mutated.
 *
 * @example
 * isPhoneNumber({ text: "2015550123", country: "US" }) // true
 * isPhoneNumber("+1 201 555 0123") // true
 * isPhoneNumber("2015550123") // false
 * isPhoneNumber({ text: "123", country: "US" }) // false
 * @see {@link listPhoneNumberCountries} Lists the countries this check knows.
 * @see {@link isE164} Checks the E.164 shape without a country plan.
 * @see {@link formatPhoneNumber} Writes an accepted number in a chosen format.
 */
export function isPhoneNumber(
    input: string | IsPhoneNumberArgumentsType,
): boolean {
    const { text, country } =
        readTextArguments<IsPhoneNumberArgumentsType>(input);

    return parsePhoneNumber(text, country) !== undefined;
}
