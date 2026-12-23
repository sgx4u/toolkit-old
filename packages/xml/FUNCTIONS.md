# Function reference

Every function `@sgx4u/xml-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                          | What it does                                                                                                                    |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| [`findXmlElements`](./src/find-xml-elements/find-xml-elements.ts) | Finds every element at a path of names below an element, in the order of the document.                                          |
| [`formatXml`](./src/format-xml/format-xml.ts)                     | Writes an element and everything inside it as an XML 1.0 document that `parseXml` reads back to the same tree.                  |
| [`parseXml`](./src/parse-xml/parse-xml.ts)                        | Reads a well-formed XML 1.0 document into a tree and returns its root element, or `undefined` when the text is not well formed. |
