import { removeDiacritics } from "@sgx4u/string-toolkit";

/**
 * The ASCII letters of `text` in uppercase, in order.
 *
 * Accents are removed first, so `É` is read as `E`. Other characters are
 * left out.
 *
 * @example
 * readPhoneticLetters("Éric") // ["E", "R", "I", "C"]
 */
export function readPhoneticLetters(text: string): string[] {
    const letters: string[] = [];
    for (const character of removeDiacritics(text).toUpperCase()) {
        if (character >= "A" && character <= "Z") letters.push(character);
    }

    return letters;
}
