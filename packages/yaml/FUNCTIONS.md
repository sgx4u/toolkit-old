# Function reference

Every function `@sgx4u/yaml-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                   | What it does                                                                 |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [`formatYaml`](./src/format-yaml/format-yaml.ts)                           | Writes a value as YAML that YAML 1.1 and 1.2 readers read back the same.     |
| [`parseYaml`](./src/parse-yaml/parse-yaml.ts)                              | Reads YAML text as YAML 1.2 reads it, or says why it does not.               |
| [`parseYamlDocuments`](./src/parse-yaml-documents/parse-yaml-documents.ts) | Reads every document of a YAML text, such as a file of Kubernetes manifests. |
