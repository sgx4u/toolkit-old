# Function reference

Every function `@sgx4u/encoding-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                   | What it does                                                            |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| [`decodeBase32ToBytes`](./src/decode-base32-to-bytes/decode-base32-to-bytes.ts)            | Decodes Base32 to bytes, such as an authenticator app secret.           |
| [`decodeBase64`](./src/decode-base64/decode-base64.ts)                                     | Decodes standard Base64 to text.                                        |
| [`decodeBase64ToBytes`](./src/decode-base64-to-bytes/decode-base64-to-bytes.ts)            | Decodes standard Base64 to bytes, such as a file or a key.              |
| [`decodeBase64Url`](./src/decode-base64-url/decode-base64-url.ts)                          | Decodes URL-safe Base64 to text.                                        |
| [`decodeBase64UrlToBytes`](./src/decode-base64-url-to-bytes/decode-base64-url-to-bytes.ts) | Decodes URL-safe Base64 to bytes, such as a key or a signature.         |
| [`decodeHex`](./src/decode-hex/decode-hex.ts)                                              | Decodes hexadecimal text to text.                                       |
| [`decodeHexToBytes`](./src/decode-hex-to-bytes/decode-hex-to-bytes.ts)                     | Decodes hexadecimal text to bytes, such as a hash or a signature.       |
| [`encodeBase32`](./src/encode-base32/encode-base32.ts)                                     | Encodes text or bytes as Base32, the form of authenticator app secrets. |
| [`encodeBase64`](./src/encode-base64/encode-base64.ts)                                     | Encodes text or bytes as standard Base64.                               |
| [`encodeBase64Url`](./src/encode-base64-url/encode-base64-url.ts)                          | Encodes text or bytes as URL-safe Base64 without padding.               |
| [`encodeHex`](./src/encode-hex/encode-hex.ts)                                              | Encodes text or bytes as lowercase hexadecimal.                         |
| [`fromPunycode`](./src/from-punycode/from-punycode.ts)                                     | Converts a punycode domain or label to Unicode.                         |
| [`toPunycode`](./src/to-punycode/to-punycode.ts)                                           | Converts a domain or label to ASCII punycode.                           |
