/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "encodeBase64",
        path: "dist/index.js",
        import: "{ encodeBase64 }",
        limit: "0.28 kB",
        brotli: true,
    },
    {
        name: "toPunycode",
        path: "dist/index.js",
        import: "{ toPunycode }",
        limit: "0.98 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "1.83 kB", brotli: true },
];

export default sizeLimitConfig;
