<div align="center">
<h1 align="center">⚙️ How @sgx4u/language-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [English, unless it takes a locale](#english)
- [Numbers in words](#numbers)
- [Key phrases and offensive words](#phrases)
- [The data comes with the function](#data)
- [What is a guess](#guesses)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="english">🔤 English, unless it takes a locale</h2>

The word forms, number words, syllables, readability scores and phonetic codes follow English. `removeStopWords`, `extractKeywords` and `extractKeyPhrases` take a `locale` for the list of [stop words](../../glossary.md#language-words), and `formatCount` takes one for its number. A language without a list keeps every word, and a malformed locale such as `"en_US"` is read as English.

`pluralize`, `singularize` and `formatCount` inflect the last word of a phrase, and in an `X of Y` phrase the noun before `of`, so `cup of coffee` becomes `cups of coffee`. Spaces and punctuation after the noun are kept, and a possessive such as `child's` stays as it is.

Where words are compared, `’` counts as `'` and an accent typed as a separate mark counts as the composed letter. A `stemWord` stem is written that way; other text you get back is as you wrote it. `getIndefiniteArticle` reads a word in capitals letter by letter, so give a shouted word in lower case.

```ts
import {
    getIndefiniteArticle,
    removeStopWords,
    singularize,
    spellNumber,
} from "@sgx4u/language-toolkit";

singularize("mice");
// "mouse"

getIndefiniteArticle("hour");
// "an"

spellNumber(42);
// "forty-two"

removeStopWords("the cat and the hat");
// "cat hat"
```

<br />

<h2 id="numbers">🔢 Numbers in words</h2>

Large numbers follow millions unless you ask for `system: "indian"`, which groups by lakh and crore. `parseNumberWords` reads both, and gives `undefined` for text that is not one number. `spellCurrency` rounds to the ISO 4217 decimal places of each currency it names, on every runtime, with a half going away from zero as the number is written.

```ts
import {
    parseNumberWords,
    spellCurrency,
    spellNumber,
} from "@sgx4u/language-toolkit";

spellNumber({ count: 2500000, system: "indian" });
// "twenty-five lakh"

spellCurrency({ amount: -2.5, currency: "GBP" });
// "minus two pounds and fifty pence"

parseNumberWords("minus one point five");
// -1.5
```

<br />

<h2 id="phrases">🔎 Key phrases and offensive words</h2>

`extractKeyPhrases` treats each run of words between stop words, punctuation and line breaks as one phrase. Long and repeated phrases score highest.

`findProfanity` finds whole words only, so `class` passes. It reads simple disguises such as `sh1t` and `f*ck`, but not letters spaced apart or words joined together. Text written without spaces, such as Japanese or Thai, is split into words first. Its list is English, with about 140 swear words and slurs chosen from [`cuss`](https://github.com/words/cuss) (MIT license). It leaves out mild words and words with a common innocent meaning, so add your own with `extraWords` and let one through with `allowedWords`.

```ts
import { extractKeyPhrases, findProfanity } from "@sgx4u/language-toolkit";

extractKeyPhrases({ text: "red apples and a red apple", limit: 1 });
// [{ phrase: "red apples", score: 8 }]

findProfanity("What the f*ck");
// [{ word: "fuck", start: 9, end: 13 }]
```

<br />

<h2 id="data">📚 The data comes with the function</h2>

Some functions need data: which words are common, which spellings break the syllable rule, which letters a language uses. The package carries that data, and a bundler keeps it only if you import the function that reads it. The largest is `detectLanguage`, about 350 kB compressed; `countSyllables` and `getReadabilityScore` bring about 30 kB.

<br />

<h2 id="guesses">🎲 What is a guess</h2>

`detectLanguage` compares letters, so read its `confidence` before you act on it, and give it a whole sentence when you can. Close languages, such as Danish and Norwegian, need more text than distant ones. A phonetic code is rough on purpose: it puts words that sound close in one group.

```ts
import { countSyllables, detectLanguage } from "@sgx4u/language-toolkit";

detectLanguage("Todos los seres humanos nacen libres")?.language;
// "es"

detectLanguage("hi");
// undefined

countSyllables("hello");
// 2
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/language-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/string-toolkit`, and only the functions used from it reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
