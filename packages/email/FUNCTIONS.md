# Function reference

Every function `@sgx4u/email-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                        | What it does                                                                        |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [`extractEmailReply`](./src/extract-email-reply/extract-email-reply.ts)         | Keeps what the sender of a plain-text email wrote and drops the rest of the thread. |
| [`formatEmailAddress`](./src/format-email-address/format-email-address.ts)      | Writes a name and an email address as one mailbox of a mail header.                 |
| [`getEmailSuggestion`](./src/get-email-suggestion/get-email-suggestion.ts)      | Suggests the address someone meant when its mail provider is mistyped.              |
| [`isDisposableEmail`](./src/is-disposable-email/is-disposable-email.ts)         | Reports whether the domain of an email address is a throwaway mail service.         |
| [`isFreeEmailProvider`](./src/is-free-email-provider/is-free-email-provider.ts) | Reports whether an email address uses a free consumer mailbox provider.             |
| [`isRoleEmail`](./src/is-role-email/is-role-email.ts)                           | Reports whether an email address names a role or a shared mailbox.                  |
| [`normalizeEmail`](./src/normalize-email/normalize-email.ts)                    | Writes one form of an email address for all spellings of its mailbox.               |
| [`parseEmailAddresses`](./src/parse-email-addresses/parse-email-addresses.ts)   | Reads the names and addresses of a recipient list or a mail header.                 |
