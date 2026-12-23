<div align="center">
<h1 align="center">⚙️ How @sgx4u/shell-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Quoting reads back](#round-trip)
- [A quote that is not closed](#unclosed)
- [Reading a whole line](#commands)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="round-trip">🔁 Quoting reads back</h2>

A text with a space, a quote or a `$` is put in single quotes, where the shell changes nothing.

```ts
import { quoteShellArgument, splitShellArguments } from "@sgx4u/shell-toolkit";

const quoted = quoteShellArgument("cost: $5; ok");

splitShellArguments(`echo ${quoted}`);
// ["echo", "cost: $5; ok"]
```

<br />

<h2 id="unclosed">❓ A quote that is not closed</h2>

A shell would wait for more input. The function gives `undefined`, so you can tell the person that the command is not complete.

```ts
import { splitShellArguments } from "@sgx4u/shell-toolkit";

splitShellArguments("echo 'hello");
// undefined
```

<br />

<h2 id="commands">🔎 Reading a whole line</h2>

`splitShellArguments` treats `&&` as text, so use `parseShellCommand` to check a line. It gives one entry for each command, with its assignments, arguments, redirections, the operator after it and `hasExpansion`.

```ts
import { parseShellCommand } from "@sgx4u/shell-toolkit";

const allowed = new Set(["ls", "wc"]);

function isAllowed(line: string): boolean {
    const commands = parseShellCommand(line);
    if (commands === undefined) return false;

    return commands.every(
        (command) =>
            !command.hasExpansion &&
            command.assignments.length === 0 &&
            command.redirections.length === 0 &&
            allowed.has(command.arguments[0] ?? ""),
    );
}

isAllowed("ls -a | wc -l"); // true
isAllowed("ls; rm -rf /"); // false
isAllowed("ls $(rm -rf /)"); // false
```

`hasExpansion` is true when the words that run may differ from the ones given: for a variable, a glob, braces or a tilde, and for a `$'...'` word. Bash decodes `$'--dry-run'` to `--dry-run`, but `dash`, which is `/bin/sh` on Ubuntu and Debian, passes `$--dry-run`. So `isAllowed` above refuses such a line, though its values can still be read.

It reads plain commands only. Command substitutions, subshells, here-documents, `if` and loops, and text with a carriage return give `undefined`. The JSDoc lists every case.

An allowed program can still run others, as `xargs` and `npm test` do. The check covers the text of the line, not what the programs do.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/shell-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
