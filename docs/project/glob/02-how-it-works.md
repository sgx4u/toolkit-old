<div align="center">
<h1 align="center">⚙️ How @sgx4u/glob-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [The syntax](#syntax)
- [Lists and exclusions](#lists)
- [Names that hold glob characters](#escape)
- [Regular expressions](#regexp)
- [Hidden files](#dot)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="syntax">✳️ The syntax</h2>

`*` stays inside one folder and `**` crosses folders. `{a,b}` is a choice, `{1..5}` a number range and `[abc]` one character of a set, which can be a class such as `[[:digit:]]`. The extended groups `@(a|b)`, `?(a)`, `*(a)`, `+(a)` and `!(a)` work within one folder name. Braces inside a group are more options of it, so `!(*.{test,spec}).ts` excludes both kinds of file. A leading `./` is ignored.

```ts
import { matchesGlob } from "@sgx4u/glob-toolkit";

matchesGlob({ path: "src/a/b.ts", pattern: "src/*.ts" });
// false

matchesGlob({ path: "src/a/b.ts", pattern: "src/**/*.ts" });
// true

matchesGlob({ path: "photo.png", pattern: "*.{png,jpg}" });
// true

matchesGlob({ path: "page-07.md", pattern: "page-{01..12}.md" });
// true

matchesGlob({ path: "src/a.tsx", pattern: "src/*.@(ts|tsx)" });
// true
```

<br />

<h2 id="lists">📋 Lists and exclusions</h2>

The patterns of a list apply in order. A plain one adds its matches and one that starts with `!` takes them away. A list of only `!` patterns starts with every path, as micromatch does. Write `\!` for a name that starts with `!`.

```ts
import { matchesGlob } from "@sgx4u/glob-toolkit";

matchesGlob({ path: "src/a.test.ts", pattern: ["src/**", "!**/*.test.ts"] });
// false

matchesGlob({ path: "src/a.ts", pattern: ["!**/*.test.ts"] });
// true
```

<br />

<h2 id="escape">🔤 Names that hold glob characters</h2>

A folder named `[id]` reads as a class. Escape a real name before you put it in a pattern.

```ts
import { escapeGlob, matchesGlob } from "@sgx4u/glob-toolkit";

matchesGlob({
    path: "app/[id]/page.tsx",
    pattern: `${escapeGlob("app/[id]")}/*.tsx`,
});
// true
```

<br />

<h2 id="regexp">🧵 Regular expressions</h2>

`globToRegExp` takes one pattern and gives an expression that matches the same paths. A regular expression can backtrack for a very long time, so for a pattern where that could happen, such as `+(a|aa)`, it gives an expression that matches nothing, whose `source` is `(?!)`. It does the same when the source would be longer than 30,000 characters, or when the copies a `!(…)` needs pass 100,000 pieces. `matchesGlob` runs those patterns safely, and is the one to use for a pattern from someone you do not trust.

<br />

<h2 id="dot">👻 Hidden files</h2>

A name that starts with a dot is matched only when the pattern has the dot, or with `dot: true`. The dot is a plain `.` or a class that lists it on its own, as `[.]` does; `[!a]` and `[[:punct:]]` do not take it.

The folder names `.` and `..` are matched only when the pattern writes them as plain characters. No wildcard takes them, also with `dot: true`, so `src/**` does not match `src/../secret`.

```ts
import { matchesGlob } from "@sgx4u/glob-toolkit";

matchesGlob({ path: ".env", pattern: "*" });
// false

matchesGlob({ path: ".env", pattern: "*", dot: true });
// true
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/glob-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
