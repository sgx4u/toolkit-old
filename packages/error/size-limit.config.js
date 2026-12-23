/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getErrorMessage",
        path: "dist/index.js",
        import: "{ getErrorMessage }",
        limit: "1.36 kB",
        brotli: true,
    },
    {
        name: "attempt",
        path: "dist/index.js",
        import: "{ attempt }",
        limit: "1.48 kB",
        brotli: true,
    },
    {
        name: "serializeError",
        path: "dist/index.js",
        import: "{ serializeError }",
        limit: "1.49 kB",
        brotli: true,
    },
    {
        name: "createErrorClass",
        path: "dist/index.js",
        import: "{ createErrorClass }",
        limit: "0.32 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.83 kB", brotli: true },
];

export default sizeLimitConfig;
