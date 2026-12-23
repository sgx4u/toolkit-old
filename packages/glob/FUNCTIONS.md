# Function reference

Every function `@sgx4u/glob-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                   | What it does                                                                                |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [`escapeGlob`](./src/escape-glob/escape-glob.ts)           | Escapes the glob characters of `text`, so the pattern matches only that text.               |
| [`globToRegExp`](./src/glob-to-reg-exp/glob-to-reg-exp.ts) | Builds an anchored regular expression from a glob `pattern`.                                |
| [`matchesGlob`](./src/matches-glob/matches-glob.ts)        | Reports whether `path` matches a glob `pattern`, or a list of patterns with `!` exclusions. |
