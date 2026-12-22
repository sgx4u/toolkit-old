/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "retry",
        path: "dist/index.js",
        import: "{ retry }",
        limit: "0.53 kB",
        brotli: true,
    },
    {
        name: "createLimiter",
        path: "dist/index.js",
        import: "{ createLimiter }",
        limit: "0.39 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "0.95 kB", brotli: true },
];

export default sizeLimitConfig;
