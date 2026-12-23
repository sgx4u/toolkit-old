<div align="center">
<h1 align="center">📄 What @sgx4u/yaml-toolkit Is 📄</h1>

<h3 align="center">Reads YAML 1.2 exactly or refuses it with a line number, and writes YAML that 1.1 and 1.2 readers read the same.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/yaml-toolkit` reads YAML into plain values and writes plain values as YAML. It reads a text exactly or refuses it with a reason and a line number. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Read a config file, a CI workflow, a Compose file or an OpenAPI file
- Read a file of several Kubernetes manifests
- Read the front matter of a Markdown file, which `splitFrontMatter` of `@sgx4u/markdown-toolkit` returns as text
- Check YAML that a user or a model wrote, and say which line is wrong
- Write a value as YAML, such as a config to download

It does not read all of YAML, it does not keep comments or layout when you write, it does not read files or streams, and it has no schema check.

The [Functions section of the package README](../../../packages/yaml/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
