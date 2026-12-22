/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "encodeBase64",
        path: "dist/index.js",
        import: "{ encodeBase64 }",
        limit: "0.32 kB",
        brotli: true,
    },
    {
        name: "decodeBase64ToBytes",
        path: "dist/index.js",
        import: "{ decodeBase64ToBytes }",
        limit: "0.35 kB",
        brotli: true,
    },
    {
        name: "decodeBase32ToBytes",
        path: "dist/index.js",
        import: "{ decodeBase32ToBytes }",
        limit: "0.31 kB",
        brotli: true,
    },
    {
        name: "toPunycode",
        path: "dist/index.js",
        import: "{ toPunycode }",
        limit: "1.29 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.31 kB", brotli: true },
];

export default sizeLimitConfig;
