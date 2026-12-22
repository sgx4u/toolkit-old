# Function reference

Every function `@sgx4u/redact-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                  | What it does                                                                                                                                  |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [`createRedactionStream`](./src/create-redaction-stream/create-redaction-stream.ts)       | Creates a `TransformStream` that redacts text as it flows, also a value split across chunks.                                                  |
| [`createRestorationStream`](./src/create-restoration-stream/create-restoration-stream.ts) | Creates a `TransformStream` that puts values back in streamed text, such as a model's reply, also where a placeholder is split across chunks. |
| [`maskCreditCard`](./src/mask-credit-card/mask-credit-card.ts)                            | Masks the digits of a card number and keeps separators in place.                                                                              |
| [`maskEmail`](./src/mask-email/mask-email.ts)                                             | Masks the local part of an email address.                                                                                                     |
| [`maskPhoneNumber`](./src/mask-phone-number/mask-phone-number.ts)                         | Masks the digits of a phone number and keeps separators in place.                                                                             |
| [`maskString`](./src/mask-string/mask-string.ts)                                          | Replaces the middle of `text` with a mask character.                                                                                          |
| [`redactSecrets`](./src/redact-secrets/redact-secrets.ts)                                 | Replaces API keys, tokens and private keys in text before it is logged or sent to a model.                                                    |
| [`redactText`](./src/redact-text/redact-text.ts)                                          | Replaces personal data and secrets in text with placeholders that `restoreText` can turn back.                                                |
| [`restoreText`](./src/restore-text/restore-text.ts)                                       | Puts the original values back where their placeholders stand.                                                                                 |
