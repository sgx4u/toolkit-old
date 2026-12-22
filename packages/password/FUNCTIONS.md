# Function reference

Every function `@sgx4u/password-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                      | What it does                                              |
| ----------------------------------------------------------------------------- | --------------------------------------------------------- |
| [`getPasswordStrength`](./src/get-password-strength/get-password-strength.ts) | Estimates how many guesses a password takes.              |
| [`isCommonPassword`](./src/is-common-password/is-common-password.ts)          | Reports whether text is one of the most common passwords. |
| [`isStrongPassword`](./src/is-strong-password/is-strong-password.ts)          | Reports whether the text meets a password policy.         |
| [`listPasswordIssues`](./src/list-password-issues/list-password-issues.ts)    | Lists the password-policy rules the text fails.           |
