# Function reference

Every function `@sgx4u/git-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                  | What it does                                                            |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [`isGitBranchName`](./src/is-git-branch-name/is-git-branch-name.ts)                       | Reports whether `name` can be the name of a git branch.                 |
| [`isGitIgnored`](./src/is-git-ignored/is-git-ignored.ts)                                  | Reports whether the rules of a `.gitignore` file ignore a path.         |
| [`parseConventionalCommit`](./src/parse-conventional-commit/parse-conventional-commit.ts) | Reads a Conventional Commits 1.0.0 message.                             |
| [`parseGitUrl`](./src/parse-git-url/parse-git-url.ts)                                     | Reads the URL of a remote git repository into its host, owner and name. |
