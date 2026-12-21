# Function reference

Every function `@sgx4u/string-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                                      | What it does                                                                    |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [`atString`](./src/at-string/at-string.ts)                                                                    | Returns one unit of `text` at `index`.                                          |
| [`capitalize`](./src/capitalize/capitalize.ts)                                                                | Upper-cases the first grapheme of the text.                                     |
| [`collapseWhitespace`](./src/collapse-whitespace/collapse-whitespace.ts)                                      | Collapses each whitespace run to one ASCII space and trims the ends.            |
| [`convertCase`](./src/convert-case/convert-case.ts)                                                           | Converts the text to the named case.                                            |
| [`countBytes`](./src/count-bytes/count-bytes.ts)                                                              | Returns the UTF-8 byte length of `text`.                                        |
| [`countLines`](./src/count-lines/count-lines.ts)                                                              | Counts lines with the same split as `splitLines`.                               |
| [`countOccurrences`](./src/count-occurrences/count-occurrences.ts)                                            | Counts how many times `search` occurs in `text`.                                |
| [`countSentences`](./src/count-sentences/count-sentences.ts)                                                  | Counts sentences with the same split as `splitSentences`.                       |
| [`countSyllables`](./src/count-syllables/count-syllables.ts)                                                  | Counts English syllables in a word or in a text.                                |
| [`countWords`](./src/count-words/count-words.ts)                                                              | Counts the words of prose with `Intl.Segmenter`.                                |
| [`decodeBase64`](./src/decode-base64/decode-base64.ts)                                                        | Decodes standard Base64 to text.                                                |
| [`decodeBase64Url`](./src/decode-base64-url/decode-base64-url.ts)                                             | Decodes URL-safe Base64 to text.                                                |
| [`decodeHex`](./src/decode-hex/decode-hex.ts)                                                                 | Decodes hexadecimal text to text.                                               |
| [`dedent`](./src/dedent/dedent.ts)                                                                            | Removes the common leading indent and one leading and trailing newline.         |
| [`detectLanguage`](./src/detect-language/detect-language.ts)                                                  | Guesses the language of the text.                                               |
| [`diffText`](./src/diff-text/diff-text.ts)                                                                    | Compares two texts and returns the parts in order.                              |
| [`drop`](./src/drop/drop.ts)                                                                                  | Removes `count` units from the start of `text`.                                 |
| [`dropLast`](./src/drop-last/drop-last.ts)                                                                    | Removes `count` units from the end of `text`.                                   |
| [`encodeBase64`](./src/encode-base64/encode-base64.ts)                                                        | Encodes text as standard Base64.                                                |
| [`encodeBase64Url`](./src/encode-base64-url/encode-base64-url.ts)                                             | Encodes text as URL-safe Base64 without padding.                                |
| [`encodeHex`](./src/encode-hex/encode-hex.ts)                                                                 | Encodes text as lowercase hexadecimal.                                          |
| [`endsWith`](./src/ends-with/ends-with.ts)                                                                    | Reports whether `text` ends with `search` at `position`.                        |
| [`ensurePrefix`](./src/ensure-prefix/ensure-prefix.ts)                                                        | Returns `text` with `prefix` applied once.                                      |
| [`ensureSuffix`](./src/ensure-suffix/ensure-suffix.ts)                                                        | Returns `text` with `suffix` applied once.                                      |
| [`escapeCsv`](./src/escape-csv/escape-csv.ts)                                                                 | Quotes a CSV field when the field would otherwise split or break a line.        |
| [`escapeHtml`](./src/escape-html/escape-html.ts)                                                              | Escapes the five ASCII characters that start HTML markup.                       |
| [`escapeHtmlEntities`](./src/escape-html-entities/escape-html-entities.ts)                                    | Escapes characters that HTML or XML would treat as markup.                      |
| [`escapeJavaScriptString`](./src/escape-javascript-string/escape-javascript-string.ts)                        | Escapes text so it can sit inside a JavaScript string literal.                  |
| [`escapeMarkdown`](./src/escape-markdown/escape-markdown.ts)                                                  | Escapes ASCII punctuation so CommonMark renders the text literally.             |
| [`escapeRegExp`](./src/escape-reg-exp/escape-reg-exp.ts)                                                      | Escapes text so it can be pasted into a regular expression as a literal.        |
| [`extractCodeBlocks`](./src/extract-code-blocks/extract-code-blocks.ts)                                       | Returns the fenced code blocks of Markdown text or a model reply.               |
| [`extractEmails`](./src/extract-emails/extract-emails.ts)                                                     | Finds email addresses in the text.                                              |
| [`extractEmojis`](./src/extract-emojis/extract-emojis.ts)                                                     | Lists the emoji graphemes of the text.                                          |
| [`extractHashtags`](./src/extract-hashtags/extract-hashtags.ts)                                               | Finds hashtags in the text.                                                     |
| [`extractKeywords`](./src/extract-keywords/extract-keywords.ts)                                               | Counts keywords in the text, most frequent first.                               |
| [`extractMentions`](./src/extract-mentions/extract-mentions.ts)                                               | Finds `@` mentions in the text.                                                 |
| [`extractNumbers`](./src/extract-numbers/extract-numbers.ts)                                                  | Finds numbers written in the text.                                              |
| [`extractUrls`](./src/extract-urls/extract-urls.ts)                                                           | Finds URLs in the text.                                                         |
| [`findClosestMatch`](./src/find-closest-match/find-closest-match.ts)                                          | Returns the candidate closest to `text`.                                        |
| [`findClosestMatches`](./src/find-closest-matches/find-closest-matches.ts)                                    | Returns the closest candidates, best first.                                     |
| [`findFuzzyMatches`](./src/find-fuzzy-matches/find-fuzzy-matches.ts)                                          | Finds candidates whose characters contain the query in order, best first.       |
| [`formatCount`](./src/format-count/format-count.ts)                                                           | Formats a count and the matching English noun.                                  |
| [`formatCreditCardNumber`](./src/format-credit-card-number/format-credit-card-number.ts)                      | Groups the digits in the text as the card prints them.                          |
| [`formatIban`](./src/format-iban/format-iban.ts)                                                              | Groups the letters and digits in the text into fours.                           |
| [`formatSprintf`](./src/format-sprintf/format-sprintf.ts)                                                     | Formats a template with a small `sprintf` subset.                               |
| [`fromPunycode`](./src/from-punycode/from-punycode.ts)                                                        | Converts a punycode domain or label to Unicode.                                 |
| [`getDamerauLevenshteinDistance`](./src/get-damerau-levenshtein-distance/get-damerau-levenshtein-distance.ts) | Returns the Damerau-Levenshtein distance between two texts.                     |
| [`getDisplayWidth`](./src/get-display-width/get-display-width.ts)                                             | Returns the monospaced columns `text` occupies.                                 |
| [`getDoubleMetaphone`](./src/get-double-metaphone/get-double-metaphone.ts)                                    | Returns the two Double Metaphone codes of an English word or name.              |
| [`getEmojiName`](./src/get-emoji-name/get-emoji-name.ts)                                                      | Returns the English CLDR short name of an emoji.                                |
| [`getExcerpt`](./src/get-excerpt/get-excerpt.ts)                                                              | Shortens `text` at the end and appends an omission.                             |
| [`getHammingDistance`](./src/get-hamming-distance/get-hamming-distance.ts)                                    | Returns the Hamming distance between two texts of equal length.                 |
| [`getIndefiniteArticle`](./src/get-indefinite-article/get-indefinite-article.ts)                              | Returns the English indefinite article for a word.                              |
| [`getInitials`](./src/get-initials/get-initials.ts)                                                           | Returns the first grapheme of each word, sliced to `maximumLength`.             |
| [`getLevenshteinDistance`](./src/get-levenshtein-distance/get-levenshtein-distance.ts)                        | Returns the Levenshtein distance between two texts.                             |
| [`getLongestCommonPrefix`](./src/get-longest-common-prefix/get-longest-common-prefix.ts)                      | Returns the longest shared grapheme prefix of `texts`.                          |
| [`getLongestCommonSubsequence`](./src/get-longest-common-subsequence/get-longest-common-subsequence.ts)       | Returns the longest common subsequence of two texts.                            |
| [`getLongestCommonSubstring`](./src/get-longest-common-substring/get-longest-common-substring.ts)             | Returns the longest contiguous shared substring.                                |
| [`getLongestCommonSuffix`](./src/get-longest-common-suffix/get-longest-common-suffix.ts)                      | Returns the longest shared grapheme suffix of `texts`.                          |
| [`getMetaphone`](./src/get-metaphone/get-metaphone.ts)                                                        | Returns the original Metaphone code of an English word.                         |
| [`getNgrams`](./src/get-ngrams/get-ngrams.ts)                                                                 | Returns overlapping groups of units from `text`.                                |
| [`getOrdinal`](./src/get-ordinal/get-ordinal.ts)                                                              | Writes an English ordinal such as `1st`, `2nd`, `3rd` or `11th`.                |
| [`getReadabilityScore`](./src/get-readability-score/get-readability-score.ts)                                 | Returns the Flesch reading ease and the Flesch-Kincaid grade of English text.   |
| [`getReadingTime`](./src/get-reading-time/get-reading-time.ts)                                                | Estimates how long text takes to read.                                          |
| [`getSimilarity`](./src/get-similarity/get-similarity.ts)                                                     | Returns a similarity score from 0 to 1.                                         |
| [`getSoundex`](./src/get-soundex/get-soundex.ts)                                                              | Returns the American Soundex code of an English name.                           |
| [`getStringLength`](./src/get-string-length/get-string-length.ts)                                             | Counts the units of `text`.                                                     |
| [`getSubstringAfter`](./src/get-substring-after/get-substring-after.ts)                                       | Returns the text after the first `separator`.                                   |
| [`getSubstringAfterLast`](./src/get-substring-after-last/get-substring-after-last.ts)                         | Returns the text after the last `separator`.                                    |
| [`getSubstringBefore`](./src/get-substring-before/get-substring-before.ts)                                    | Returns the text before the first `separator`.                                  |
| [`getSubstringBeforeLast`](./src/get-substring-before-last/get-substring-before-last.ts)                      | Returns the text before the last `separator`.                                   |
| [`getSubstringBetween`](./src/get-substring-between/get-substring-between.ts)                                 | Returns the text between the first `start` and the next `end`.                  |
| [`getTextDirection`](./src/get-text-direction/get-text-direction.ts)                                          | Returns `"ltr"`, `"rtl"` or `undefined` when the text has no strong character.  |
| [`getUniqueName`](./src/get-unique-name/get-unique-name.ts)                                                   | Returns `name`, or the same stem with the next free number.                     |
| [`hasEmoji`](./src/has-emoji/has-emoji.ts)                                                                    | Reports whether the text contains an emoji grapheme.                            |
| [`hasFullWidthCharacter`](./src/has-full-width-character/has-full-width-character.ts)                         | Reports whether `text` contains a wide or fullwidth character.                  |
| [`hasHalfWidthCharacter`](./src/has-half-width-character/has-half-width-character.ts)                         | Reports whether `text` contains a halfwidth character.                          |
| [`highlightMatches`](./src/highlight-matches/highlight-matches.ts)                                            | Wraps literal matches of `query` with `prefix` and `suffix`.                    |
| [`humanize`](./src/humanize/humanize.ts)                                                                      | Turns a token into a short sentence-style phrase.                               |
| [`includes`](./src/includes/includes.ts)                                                                      | Reports whether `text` contains `search`.                                       |
| [`includesAll`](./src/includes-all/includes-all.ts)                                                           | Reports whether `text` contains every string in `searches`.                     |
| [`includesAny`](./src/includes-any/includes-any.ts)                                                           | Reports whether `text` contains any string in `searches`.                       |
| [`indent`](./src/indent/indent.ts)                                                                            | Prefixes every non-empty line with `character` repeated `count` times.          |
| [`indexOfMatch`](./src/index-of-match/index-of-match.ts)                                                      | Returns the unit index of the first `search`, or `-1` when it is missing.       |
| [`insertString`](./src/insert-string/insert-string.ts)                                                        | Inserts `insertion` at `index` in the chosen unit.                              |
| [`interpolate`](./src/interpolate/interpolate.ts)                                                             | Replaces `{name}` or `{{name}}` placeholders with string values.                |
| [`isBlank`](./src/is-blank/is-blank.ts)                                                                       | Reports whether text is empty or contains only Unicode whitespace.              |
| [`isCamelCase`](./src/is-camel-case/is-camel-case.ts)                                                         | Reports whether the text is already camel case.                                 |
| [`isCapitalized`](./src/is-capitalized/is-capitalized.ts)                                                     | Reports whether the first grapheme of the text is an upper-case letter.         |
| [`isConstantCase`](./src/is-constant-case/is-constant-case.ts)                                                | Reports whether the text is already constant case.                              |
| [`isEqualText`](./src/is-equal-text/is-equal-text.ts)                                                         | Reports whether two texts are equal after Unicode normalization.                |
| [`isKebabCase`](./src/is-kebab-case/is-kebab-case.ts)                                                         | Reports whether the text is already kebab case.                                 |
| [`isLowerCase`](./src/is-lower-case/is-lower-case.ts)                                                         | Reports whether the text is already in lower case and contains a cased letter.  |
| [`isPascalCase`](./src/is-pascal-case/is-pascal-case.ts)                                                      | Reports whether the text is already pascal case.                                |
| [`isPlural`](./src/is-plural/is-plural.ts)                                                                    | Reports whether an English noun is plural.                                      |
| [`isSingular`](./src/is-singular/is-singular.ts)                                                              | Reports whether an English noun is singular.                                    |
| [`isSnakeCase`](./src/is-snake-case/is-snake-case.ts)                                                         | Reports whether the text is already snake case.                                 |
| [`isTrainCase`](./src/is-train-case/is-train-case.ts)                                                         | Reports whether the text is already train case.                                 |
| [`isUpperCase`](./src/is-upper-case/is-upper-case.ts)                                                         | Reports whether the text is already in upper case and contains a cased letter.  |
| [`lastIndexOfMatch`](./src/last-index-of-match/last-index-of-match.ts)                                        | Returns the last unit index of `search`, or `-1` when it is missing.            |
| [`maskCreditCard`](./src/mask-credit-card/mask-credit-card.ts)                                                | Masks the digits of a card number and keeps separators in place.                |
| [`maskEmail`](./src/mask-email/mask-email.ts)                                                                 | Masks the local part of an email address.                                       |
| [`maskPhoneNumber`](./src/mask-phone-number/mask-phone-number.ts)                                             | Masks the digits of a phone number and keeps separators in place.               |
| [`maskString`](./src/mask-string/mask-string.ts)                                                              | Replaces the middle of `text` with a mask character.                            |
| [`normalizeLineEndings`](./src/normalize-line-endings/normalize-line-endings.ts)                              | Rewrites every line ending to one chosen sequence.                              |
| [`normalizePunctuation`](./src/normalize-punctuation/normalize-punctuation.ts)                                | Turns typographic punctuation into plain ASCII punctuation.                     |
| [`pad`](./src/pad/pad.ts)                                                                                     | Pads `text` out to `maximumLength` units.                                       |
| [`padEnd`](./src/pad-end/pad-end.ts)                                                                          | Pads `text` on the right until it reaches `maximumLength` units.                |
| [`padStart`](./src/pad-start/pad-start.ts)                                                                    | Pads `text` on the left until it reaches `maximumLength` units.                 |
| [`parseCsv`](./src/parse-csv/parse-csv.ts)                                                                    | Reads CSV by RFC 4180.                                                          |
| [`pluralize`](./src/pluralize/pluralize.ts)                                                                   | Returns the English singular or plural of a noun.                               |
| [`quoteString`](./src/quote-string/quote-string.ts)                                                           | Wraps text in quotes and escapes that quote and backslashes inside it.          |
| [`removeDiacritics`](./src/remove-diacritics/remove-diacritics.ts)                                            | Removes the diacritics of Latin letters and maps a few of them to ASCII.        |
| [`removeEmojis`](./src/remove-emojis/remove-emojis.ts)                                                        | Removes emoji graphemes from the text.                                          |
| [`removePrefix`](./src/remove-prefix/remove-prefix.ts)                                                        | Removes `prefix` from the start of `text` when it is present.                   |
| [`removeStopWords`](./src/remove-stop-words/remove-stop-words.ts)                                             | Removes stop words from the text.                                               |
| [`removeSuffix`](./src/remove-suffix/remove-suffix.ts)                                                        | Removes `suffix` from the end of `text` when it is present.                     |
| [`replaceAllOccurrences`](./src/replace-all-occurrences/replace-all-occurrences.ts)                           | Replaces every match of `pattern` with `replacement`.                           |
| [`replaceEmojiShortcodes`](./src/replace-emoji-shortcodes/replace-emoji-shortcodes.ts)                        | Replaces `:shortcode:` aliases with the matching emoji.                         |
| [`replaceMany`](./src/replace-many/replace-many.ts)                                                           | Replaces many search texts in one pass over the original.                       |
| [`replaceRange`](./src/replace-range/replace-range.ts)                                                        | Replaces the units from `start` to `end` with `replacement`.                    |
| [`reverseString`](./src/reverse-string/reverse-string.ts)                                                     | Reverses `text` in the chosen unit.                                             |
| [`singularize`](./src/singularize/singularize.ts)                                                             | Returns the English singular of a noun.                                         |
| [`sliceString`](./src/slice-string/slice-string.ts)                                                           | Returns a slice of `text` in the chosen unit.                                   |
| [`slugify`](./src/slugify/slugify.ts)                                                                         | Builds a slug from letters and digits.                                          |
| [`slugifyTransliterated`](./src/slugify-transliterated/slugify-transliterated.ts)                             | Builds a slug from the transliteration of text.                                 |
| [`soundsAlike`](./src/sounds-alike/sounds-alike.ts)                                                           | Reports whether two words share a phonetic code.                                |
| [`splitByLength`](./src/split-by-length/split-by-length.ts)                                                   | Splits `text` into pieces of `length` units.                                    |
| [`splitGraphemes`](./src/split-graphemes/split-graphemes.ts)                                                  | Splits `text` into grapheme clusters.                                           |
| [`splitLines`](./src/split-lines/split-lines.ts)                                                              | Splits text on `\n`, `\r\n` and `\r`.                                           |
| [`splitOnce`](./src/split-once/split-once.ts)                                                                 | Splits `text` on the first or last `separator`.                                 |
| [`splitSentences`](./src/split-sentences/split-sentences.ts)                                                  | Splits text into sentences with `Intl.Segmenter` and trims each one.            |
| [`splitWords`](./src/split-words/split-words.ts)                                                              | Splits the text into words for case conversion.                                 |
| [`startsWith`](./src/starts-with/starts-with.ts)                                                              | Reports whether `text` starts with `search` at `position`.                      |
| [`stemWord`](./src/stem-word/stem-word.ts)                                                                    | Returns the English Porter2 (Snowball English) stem of a word.                  |
| [`stripAnsi`](./src/strip-ansi/strip-ansi.ts)                                                                 | Removes ANSI escape sequences from text.                                        |
| [`stripBom`](./src/strip-bom/strip-bom.ts)                                                                    | Removes one leading U+FEFF byte order mark.                                     |
| [`stripIndent`](./src/strip-indent/strip-indent.ts)                                                           | Removes the common indent and keeps a first line that has no indent.            |
| [`stripMarkdown`](./src/strip-markdown/strip-markdown.ts)                                                     | Returns the plain text of a Markdown document, for a preview or a search index. |
| [`swapCase`](./src/swap-case/swap-case.ts)                                                                    | Swaps the case of every cased character in the text.                            |
| [`take`](./src/take/take.ts)                                                                                  | Returns the first `count` units of `text`.                                      |
| [`takeLast`](./src/take-last/take-last.ts)                                                                    | Returns the last `count` units of `text`.                                       |
| [`toCamelCase`](./src/to-camel-case/to-camel-case.ts)                                                         | Converts the text to camel case (`fooBar`).                                     |
| [`toCapitalCase`](./src/to-capital-case/to-capital-case.ts)                                                   | Converts the text to capital case (`Foo Bar`).                                  |
| [`toConstantCase`](./src/to-constant-case/to-constant-case.ts)                                                | Converts the text to constant case (`FOO_BAR`).                                 |
| [`toDotCase`](./src/to-dot-case/to-dot-case.ts)                                                               | Converts the text to dot case (`foo.bar`).                                      |
| [`toFilename`](./src/to-filename/to-filename.ts)                                                              | Turns text into one safe file name.                                             |
| [`toKebabCase`](./src/to-kebab-case/to-kebab-case.ts)                                                         | Converts the text to kebab case (`foo-bar`).                                    |
| [`toNoCase`](./src/to-no-case/to-no-case.ts)                                                                  | Converts the text to space-separated lower case (`foo bar`).                    |
| [`toPascalCase`](./src/to-pascal-case/to-pascal-case.ts)                                                      | Converts the text to pascal case (`FooBar`).                                    |
| [`toPascalSnakeCase`](./src/to-pascal-snake-case/to-pascal-snake-case.ts)                                     | Converts the text to pascal snake case (`Foo_Bar`).                             |
| [`toPathCase`](./src/to-path-case/to-path-case.ts)                                                            | Converts the text to path case (`foo/bar`).                                     |
| [`toPunycode`](./src/to-punycode/to-punycode.ts)                                                              | Converts a domain or label to ASCII punycode.                                   |
| [`toSentenceCase`](./src/to-sentence-case/to-sentence-case.ts)                                                | Converts the text to sentence case (`Foo bar`).                                 |
| [`toSnakeCase`](./src/to-snake-case/to-snake-case.ts)                                                         | Converts the text to snake case (`foo_bar`).                                    |
| [`toTitleCase`](./src/to-title-case/to-title-case.ts)                                                         | Converts the text to title case.                                                |
| [`toTrainCase`](./src/to-train-case/to-train-case.ts)                                                         | Converts the text to train case (`Foo-Bar`), the HTTP header form.              |
| [`transliterate`](./src/transliterate/transliterate.ts)                                                       | Maps text to Latin letters.                                                     |
| [`trim`](./src/trim/trim.ts)                                                                                  | Trims graphemes from both ends of `text`.                                       |
| [`trimEnd`](./src/trim-end/trim-end.ts)                                                                       | Trims graphemes from the end of `text`.                                         |
| [`trimStart`](./src/trim-start/trim-start.ts)                                                                 | Trims graphemes from the start of `text`.                                       |
| [`truncate`](./src/truncate/truncate.ts)                                                                      | Shortens `text` to `maximumLength` units and adds an omission.                  |
| [`truncateToBytes`](./src/truncate-to-bytes/truncate-to-bytes.ts)                                             | Shortens `text` so its UTF-8 encoding is at most `maximumBytes`.                |
| [`truncateToDisplayWidth`](./src/truncate-to-display-width/truncate-to-display-width.ts)                      | Shortens `text` so its display width is at most `maximumWidth`.                 |
| [`uncapitalize`](./src/uncapitalize/uncapitalize.ts)                                                          | Lower-cases the first grapheme of the text and leaves the rest unchanged.       |
| [`unescapeHtml`](./src/unescape-html/unescape-html.ts)                                                        | Reverses {@link escapeHtml} and decodes numeric character references.           |
| [`unescapeHtmlEntities`](./src/unescape-html-entities/unescape-html-entities.ts)                              | Decodes HTML character references in the text.                                  |
| [`unquoteString`](./src/unquote-string/unquote-string.ts)                                                     | Removes one matching surrounding quote pair and unescapes it.                   |
| [`unwrapText`](./src/unwrap-text/unwrap-text.ts)                                                              | Joins wrapped lines back into paragraphs.                                       |
| [`wrapText`](./src/wrap-text/wrap-text.ts)                                                                    | Wraps text onto lines of at most `maximumWidth` display columns.                |
