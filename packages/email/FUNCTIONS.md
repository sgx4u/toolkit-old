# Function reference

Every function `@sgx4u/email-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                        | What it does                                                                |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [`getEmailSuggestion`](./src/get-email-suggestion/get-email-suggestion.ts)      | Suggests the address someone meant when its mail provider is mistyped.      |
| [`isDisposableEmail`](./src/is-disposable-email/is-disposable-email.ts)         | Reports whether the domain of an email address is a throwaway mail service. |
| [`isFreeEmailProvider`](./src/is-free-email-provider/is-free-email-provider.ts) | Reports whether an email address uses a free consumer mailbox provider.     |
| [`isRoleEmail`](./src/is-role-email/is-role-email.ts)                           | Reports whether an email address names a role or a shared mailbox.          |
| [`normalizeEmail`](./src/normalize-email/normalize-email.ts)                    | Writes one form of an email address for all spellings of its mailbox.       |
