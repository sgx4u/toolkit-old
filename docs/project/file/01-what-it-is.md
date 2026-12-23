<div align="center">
<h1 align="center">📎 What @sgx4u/file-toolkit Is 📎</h1>

<h3 align="center">Tells what a file is from its bytes, reads picture sizes, checks accept lists and splits file names.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/file-toolkit` answers questions about a file your program was given. It tells what the file is from its content, reads the size of a picture without decoding it, checks the file against an [accept list](../../glossary.md#file-words) and splits its name. It does not open files: you pass it bytes. It never throws, and it never changes what you give it.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Check that an upload really is the picture or PDF its name says
- Give an `<img>` its width and height before the picture loads
- Refuse a picture that is too large before you decode it
- Apply `accept` to files dropped on a page, and again on the server
- Put a number before the extension of a name

It leaves out safe file names (`toFilename` of the string package), sizes as text (`formatBytes` of the number package), removing photo metadata, ZIP reading and writing, and the old Office formats such as `.doc`.

The [Functions section of the package README](../../../packages/file/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
