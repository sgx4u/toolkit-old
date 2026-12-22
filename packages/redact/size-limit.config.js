/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "maskEmail",
        path: "dist/index.js",
        import: "{ maskEmail }",
        limit: "0.65 kB",
        brotli: true,
    },
    {
        name: "redactSecrets",
        path: "dist/index.js",
        import: "{ redactSecrets }",
        limit: "1.29 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.15 kB", brotli: true },
];

export default sizeLimitConfig;
