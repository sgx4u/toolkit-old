/** Every setting of the two options that move a word boundary. */
const boundarySettings = [
    { keepConsecutiveUppercase: false, mergeAmbiguousCharacters: false },
    { keepConsecutiveUppercase: false, mergeAmbiguousCharacters: true },
    { keepConsecutiveUppercase: true, mergeAmbiguousCharacters: false },
    { keepConsecutiveUppercase: true, mergeAmbiguousCharacters: true },
] as const;

/**
 * Whether `convert` returns `text` unchanged with any setting of
 * `keepConsecutiveUppercase` and `mergeAmbiguousCharacters`.
 *
 * So `sha256`, `HTTP2_PORT`, and `userID` count as written in their case,
 * although the default conversion would place a boundary inside them.
 */
export function isConvertedForm({
    text,
    convert,
}: {
    text: string;
    convert: (options: {
        text: string;
        keepConsecutiveUppercase: boolean;
        mergeAmbiguousCharacters: boolean;
    }) => string;
}): boolean {
    return boundarySettings.some(
        (setting) => convert({ text, ...setting }) === text,
    );
}
