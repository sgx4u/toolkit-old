<div align="center">
<h1 align="center">🐚 What @sgx4u/shell-toolkit Is 🐚</h1>

<h3 align="center">Reads a POSIX shell command line into its commands and arguments, and quotes an argument for one.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/shell-toolkit` is a set of 3 functions for POSIX shell text. It reads and writes the quoting, and runs nothing. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Check which programs a command line would run, before you let it run
- Split a command line into arguments
- Quote a file name or a message so a shell reads it as one argument

The [Functions section of the package README](../../../packages/shell/README.md#functions) lists every function.

It does not run commands, expand variables or globs, read `cmd.exe` or PowerShell text, or decide whether a command is safe.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
