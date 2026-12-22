# Function reference

Every function `@sgx4u/emoji-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                                | What it does                                              |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [`extractEmojis`](./src/extract-emojis/extract-emojis.ts)                                               | Lists the emoji graphemes of the text.                    |
| [`getEmojiName`](./src/get-emoji-name/get-emoji-name.ts)                                                | Returns the English CLDR short name of an emoji.          |
| [`hasEmoji`](./src/has-emoji/has-emoji.ts)                                                              | Reports whether the text contains an emoji grapheme.      |
| [`listEmojis`](./src/list-emojis/list-emojis.ts)                                                        | Lists every emoji in the order of an emoji picker.        |
| [`removeEmojis`](./src/remove-emojis/remove-emojis.ts)                                                  | Removes emoji graphemes from the text.                    |
| [`replaceEmojiShortcodes`](./src/replace-emoji-shortcodes/replace-emoji-shortcodes.ts)                  | Replaces `:shortcode:` aliases with the matching emoji.   |
| [`replaceEmojisWithShortcodes`](./src/replace-emojis-with-shortcodes/replace-emojis-with-shortcodes.ts) | Writes the emoji of a text as `:shortcode:` aliases.      |
| [`searchEmojis`](./src/search-emojis/search-emojis.ts)                                                  | Finds the emoji that match what a user types, best first. |
| [`setEmojiSkinTone`](./src/set-emoji-skin-tone/set-emoji-skin-tone.ts)                                  | Gives an emoji a skin tone, changes it or takes it off.   |
