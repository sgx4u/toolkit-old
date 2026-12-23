/** An emoji as written: a flag, a keycap, or pictographs with their variation and joiner marks. */
const EMOJI =
    /[#*0-9]️?⃣|\p{Regional_Indicator}{2}|(?:(?![#*0-9])\p{Emoji})(?:\p{Emoji_Modifier}|️)?(?:‍\p{Emoji}(?:\p{Emoji_Modifier}|️)?)*/gu;

/** A pictograph that is drawn as text, such as `™`, unless a mark after it asks for the emoji. */
const TEXT_PICTOGRAPH = /^(?!\p{Emoji_Modifier_Base})\P{Emoji_Presentation}$/u;

/** Marks drawn on the character before them, and control characters. */
const ZERO_WIDTH = /[\p{Mn}\p{Me}\p{Cc}]/gu;

/** The East Asian blocks whose characters take two columns in a fixed-width font. */
const WIDE =
    /[ᄀ-ᅟ⺀-〾ぁ-꓏ꥠ-ꥼ가-힣豈-﫿︐-︙︰-﹫！-｠￠-￦\u{20000}-\u{3FFFD}]/gu;

/**
 * The number of columns a text takes in a fixed-width font, counted as Prettier
 * counts it when it pads a Markdown table: two for an emoji or a wide
 * character, none for a combining mark.
 */
export function textWidth(text: string): number {
    return [
        ...text
            .replaceAll(EMOJI, (emoji) =>
                TEXT_PICTOGRAPH.test(emoji) ? " " : "  ",
            )
            .replaceAll(ZERO_WIDTH, "")
            .replaceAll(WIDE, "  "),
    ].length;
}
