/** Data a function reads: text, taken as UTF-8, or raw bytes. */
export type CryptoDataType = string | Uint8Array | ArrayBuffer;

/** A SHA-2 hash algorithm. */
export type HashAlgorithmType = "SHA-256" | "SHA-384" | "SHA-512";

/** The text form of a digest or a signature. */
export type DigestEncodingType = "hex" | "base64" | "base64url";

/** The HMAC algorithm of a one-time code. */
export type OneTimePasswordAlgorithmType = "SHA-1" | "SHA-256" | "SHA-512";
