<div align="center">
<h1 align="center">⚙️ How @sgx4u/string-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with an example of each.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#immutable)
- [The types are the contract](#types)
- [One character](#units)
- [Locale](#locale)
- [How you pass arguments](#arguments)
- [Counts and indexes](#counts)
- [Long calls are bounded](#bounds)
- [Addresses](#addresses)
- [Sentences and streams](#streams)
- [What you can import](#import)

<br />

<h2 id="immutable">🧊 Your input is never changed, and nothing throws</h2>

No function changes a string, a list or an object you pass in. A list it returns is a separate array. No function throws either. A text function returns text. When there is no answer, the function returns `undefined`. A predicate (`is…`, `has…`, `includes…`, `starts…`, `ends…`) returns `false`. A list function returns an empty list.

```ts
import { atString, extractUrls, isCamelCase } from "@sgx4u/string-toolkit";

atString({ text: "hi", index: 5 });
// undefined

isCamelCase("");
// false

extractUrls("none");
// []
```

<br />

<h2 id="types">📐 The types are the contract</h2>

A function takes what its types say and returns the plain result. TypeScript tells you about a wrong call; the function does not check a typed argument at run time. The places a function looks at the kind of a value are the bare form of a call, a `query` or chunks given alone or in an object, a `pattern` that may be a string or a `RegExp`, and a runtime function such as `RegExp.escape`.

If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="units">✂️ One character</h2>

A [grapheme](../../glossary.md#string-words) is what a reader sees as one character, so a family emoji, a flag, a letter with a combining mark and `\r\n` each count as one. A [code point](../../glossary.md#string-words) is one Unicode scalar. A [code unit](../../glossary.md#string-words) is one UTF-16 unit, the unit of built-in `length`. A function that counts or cuts characters counts graphemes by default. When it takes `unit`, you may pass `"codePoint"` or `"codeUnit"`.

A search does not match part of a grapheme, so `e` is not found in `e` followed by a combining accent. The one exception is a Windows line end: a search for `\r` or `\n` finds it inside `\r\n`, so `includes({ text: "a\r\nb", search: "\n" })` is `true` and `getSubstringBefore({ text: "a\r\nb", separator: "\n" })` is `"a\r"`.

```ts
import {
    getStringLength,
    reverseString,
    splitGraphemes,
    take,
} from "@sgx4u/string-toolkit";

getStringLength("a😀");
// 2

getStringLength({ text: "👨‍👩‍👧‍👦" });
// 1

getStringLength({ text: "😀", unit: "codeUnit" });
// 2

getStringLength({ text: "e\u0301", unit: "codePoint" });
// 2

splitGraphemes("e\u0301");
// ["é"]

take({ text: "👨‍👩‍👧‍👦ab", count: 1 });
// "👨‍👩‍👧‍👦"

reverseString("a😀b");
// "b😀a"
```

`countBytes` counts UTF-8 bytes. `getDisplayWidth` counts [display width](../../glossary.md#string-words). `countWords`, `countSentences` and `countLines` count those units.

```ts
import { getDisplayWidth } from "@sgx4u/string-toolkit";

getDisplayWidth("あ");
// 2
```

<br />

<h2 id="locale">🌐 Locale</h2>

Without a `locale`, case functions use locale-independent rules, so the same call gives the same result on every machine. A valid `locale` uses that locale's rules. A malformed locale, such as `"en_US"`, falls back to the locale-independent rules.

```ts
import { capitalize } from "@sgx4u/string-toolkit";

capitalize("istanbul");
// "Istanbul"

capitalize({ text: "istanbul", locale: "tr" });
// "İstanbul"

capitalize({ text: "istanbul", locale: "en_US" });
// "Istanbul"
```

Every option is passed on each call. Nothing is stored between calls, and there are no factories.

<br />

<h2 id="arguments">🧾 How you pass arguments</h2>

- A function with no option takes the bare text: `escapeRegExp("a.b")`.
- A function whose only required argument is the text takes the bare text or one flat object: `capitalize("hello")` and `capitalize({ text: "istanbul", locale: "tr" })`.
- A function with two or more required values takes one flat object: `take({ text, count })`.
- A function whose only required argument is a list takes the bare list or one flat object: `getLongestCommonPrefix(["flower", "flow"])`.

```ts
import {
    capitalize,
    escapeRegExp,
    getLongestCommonPrefix,
    take,
} from "@sgx4u/string-toolkit";

escapeRegExp("a.b");
// "\\x61\\.b"

capitalize("hello");
// "Hello"

take({ text: "hello", count: 2 });
// "he"

getLongestCommonPrefix(["flower", "flow"]);
// "flow"
```

<br />

<h2 id="counts">🔢 Counts and indexes</h2>

A count, length, index or width is clamped the way built-in `slice` does it. `NaN` and a negative count are `0`. A fraction is cut to a whole number. A negative slice index counts from the end. `atString` gives `undefined` past either end.

```ts
import { atString, sliceString, take } from "@sgx4u/string-toolkit";

take({ text: "hello", count: -1 });
// ""

take({ text: "hello", count: Number.NaN });
// ""

take({ text: "hello", count: 2.9 });
// "he"

sliceString({ text: "hello", start: -2 });
// "lo"

atString({ text: "hi", index: -1 });
// "i"

atString({ text: "hi", index: 5 });
// undefined
```

<br />

<h2 id="bounds">🛑 Long calls are bounded</h2>

The text a function creates from a count is at most 1,000,000 code units, so a huge pad or indent cannot exhaust memory. The text you pass is never cut. A two-text comparison whose unit lengths multiply past 16,000,000 cells has no answer.

- `pad`, `padStart` and `padEnd` add at most 1,000,000 code units of padding.
- `formatSprintf` adds at most 1,000,000 characters of width padding in one call.
- `indent` adds at most 1,000,000 code units of prefixes to all lines together, so a large `count` on a text of many lines repeats the character fewer times.
- `getLevenshteinDistance`, `getDamerauLevenshteinDistance`, `getLongestCommonSubsequence`, `getLongestCommonSubstring` and `getSimilarity` give `undefined` past 16,000,000 cells.

```ts
import {
    getLevenshteinDistance,
    pad,
    truncate,
    wrapText,
} from "@sgx4u/string-toolkit";

pad({ text: "a", maximumLength: 3 });
// " a "

truncate({ text: "hello world", maximumLength: 8 });
// "hello w…"

wrapText({ text: "hello world", maximumWidth: 8 });
// "hello\nworld"

getLevenshteinDistance({ first: "kitten", second: "sitting" });
// 3
```

<br />

<h2 id="addresses">🔗 Addresses</h2>

One scanner reads addresses, so the functions that find them agree. A URL starts with `http://`, `https://` or `www.` and has a top-level domain. Sentence punctuation stays outside it, and so do `*`, `_` and `~~` that wrap it. A URL with no path ends with its domain, even when text follows without a space, as in Korean or in Markdown bold. A `#` or `@` inside a URL is part of the URL, not a hashtag or a mention. An email address does not keep the marks that open it, such as `**`, `~~`, `{` or `|`, or a `*` or `_` that closes later on the line.

```ts
import { extractHashtags, splitByLinks } from "@sgx4u/string-toolkit";

splitByLinks("See www.a.com.");
// [{ kind: "text", text: "See " }, { kind: "url", text: "www.a.com", href: "https://www.a.com" }, { kind: "text", text: "." }]

extractHashtags("https://a.com/docs#install");
// []
```

A bare domain such as `a.com` is not a URL, and an email address with an international domain is not found.

<br />

<h2 id="streams">🌊 Sentences and streams</h2>

`splitSentences` does not end a sentence after `Dr.`, an initial or most other common abbreviations. It knows the usual ones of English, German, Spanish, French, Italian, Dutch and Portuguese. It can still be wrong where only the meaning tells, as in a list of names after `U.S.`.

`iterateLines` and `iterateSentences` take chunks, such as the parts of a model's answer, and give each line or sentence when it has ended.

```ts
import { iterateSentences } from "@sgx4u/string-toolkit";

for await (const sentence of iterateSentences(["Hi. How ", "are you?"])) {
    console.log(sentence);
}
// "Hi."
// "How are you?"
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/string-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. Every function is listed in the [Functions section of the package README](../../../packages/string/README.md#functions); the JSDoc above each one documents it, and the arguments are described on the fields of its `.type.ts`.

```ts
import { slugify } from "@sgx4u/string-toolkit";

slugify("Café au lait");
// "cafe-au-lait"
```

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
