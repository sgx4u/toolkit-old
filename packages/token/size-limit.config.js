/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "estimateTokenCount",
        path: "dist/index.js",
        import: "{ estimateTokenCount }",
        limit: "0.26 kB",
        brotli: true,
    },
    {
        name: "countTokens",
        path: "dist/index.js",
        import: "{ countTokens }",
        limit: "983.43 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "983.47 kB", brotli: true },
];

export default sizeLimitConfig;
