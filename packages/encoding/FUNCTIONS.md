# Function reference

Every function `@sgx4u/encoding-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                          | What it does                                     |
| ----------------------------------------------------------------- | ------------------------------------------------ |
| [`decodeBase64`](./src/decode-base64/decode-base64.ts)            | Decodes standard Base64 to text.                 |
| [`decodeBase64Url`](./src/decode-base64-url/decode-base64-url.ts) | Decodes URL-safe Base64 to text.                 |
| [`decodeHex`](./src/decode-hex/decode-hex.ts)                     | Decodes hexadecimal text to text.                |
| [`encodeBase64`](./src/encode-base64/encode-base64.ts)            | Encodes text as standard Base64.                 |
| [`encodeBase64Url`](./src/encode-base64-url/encode-base64-url.ts) | Encodes text as URL-safe Base64 without padding. |
| [`encodeHex`](./src/encode-hex/encode-hex.ts)                     | Encodes text as lowercase hexadecimal.           |
| [`fromPunycode`](./src/from-punycode/from-punycode.ts)            | Converts a punycode domain or label to Unicode.  |
| [`toPunycode`](./src/to-punycode/to-punycode.ts)                  | Converts a domain or label to ASCII punycode.    |
