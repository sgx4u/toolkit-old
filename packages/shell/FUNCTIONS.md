# Function reference

Every function `@sgx4u/shell-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                      | What it does                                                                                                                             |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| [`parseShellCommand`](./src/parse-shell-command/parse-shell-command.ts)       | Reads a `sh` or `bash` command line into its simple commands, without running or expanding anything, so you can check what it would run. |
| [`quoteShellArgument`](./src/quote-shell-argument/quote-shell-argument.ts)    | Quotes one argument for a POSIX shell so `splitShellArguments` reads it back as the same text.                                           |
| [`splitShellArguments`](./src/split-shell-arguments/split-shell-arguments.ts) | Splits a command line as a POSIX shell does, without expansion.                                                                          |
