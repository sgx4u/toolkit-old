<div align="center">
<h1 align="center">🌿 What @sgx4u/git-toolkit Is 🌿</h1>

<h3 align="center">Reads commit messages and repository URLs, and checks ignore rules and branch names.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/git-toolkit` works on the text git keeps. It reads a [conventional commit](../../glossary.md#git-words) message and the [URL of a remote](../../glossary.md#git-words) repository, and it judges ignore rules and branch names. It never runs git. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Check that a commit message is a conventional commit
- Group commits by type for a changelog
- Find breaking changes
- Turn `git@host:owner/name.git` and its `https` form into the same owner and name
- Skip the files a `.gitignore` leaves out when you walk a project
- Check a branch name before you pass it to git

It leaves out running git, unified diffs, npm shorthands such as `github:owner/name`, and choosing the next version.

The [Functions section of the package README](../../../packages/git/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
