import type { HiddenCharacterType } from "../types/hidden-character.type.js";

/** Writes `text` with each found character swapped for what `write` returns. */
export function replaceHidden(
    text: string,
    found: HiddenCharacterType[],
    write: (character: HiddenCharacterType) => string,
): string {
    let result = "";
    let end = 0;
    for (const character of found) {
        result += text.slice(end, character.index) + write(character);
        end = character.index + character.length;
    }

    return result + text.slice(end);
}
