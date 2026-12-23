# Function reference

Every function `@sgx4u/unicode-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                               | What it does                                                                            |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [`areConfusable`](./src/are-confusable/are-confusable.ts)                              | Tells whether two texts look alike, such as a name and its spoof.                       |
| [`escapeHiddenCharacters`](./src/escape-hidden-characters/escape-hidden-characters.ts) | Writes each hidden character as `<U+200B>`, so a person can see it.                     |
| [`findHiddenCharacters`](./src/find-hidden-characters/find-hidden-characters.ts)       | Lists the hidden characters of a text: the ones a reader cannot see.                    |
| [`getScripts`](./src/get-scripts/get-scripts.ts)                                       | Lists the Unicode scripts a text is written in, such as `Latin` or `Greek`.             |
| [`hasHiddenCharacters`](./src/has-hidden-characters/has-hidden-characters.ts)          | Tells whether a text holds a hidden character.                                          |
| [`isMixedScript`](./src/is-mixed-script/is-mixed-script.ts)                            | Tells whether a text mixes scripts in a way that ordinary writing does not.             |
| [`revealHiddenText`](./src/reveal-hidden-text/reveal-hidden-text.ts)                   | Reads the text smuggled into a text as invisible tag characters or variation selectors. |
| [`stripHiddenCharacters`](./src/strip-hidden-characters/strip-hidden-characters.ts)    | Removes the hidden characters from a text.                                              |
| [`toConfusableSkeleton`](./src/to-confusable-skeleton/to-confusable-skeleton.ts)       | Returns the UTS #39 skeleton of a text, the form to compare look-alikes by.             |
