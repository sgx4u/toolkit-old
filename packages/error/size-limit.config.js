/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getErrorMessage",
        path: "dist/index.js",
        import: "{ getErrorMessage }",
        limit: "1.33 kB",
        brotli: true,
    },
    {
        name: "attempt",
        path: "dist/index.js",
        import: "{ attempt }",
        limit: "1.45 kB",
        brotli: true,
    },
    {
        name: "serializeError",
        path: "dist/index.js",
        import: "{ serializeError }",
        limit: "1.47 kB",
        brotli: true,
    },
    {
        name: "createErrorClass",
        path: "dist/index.js",
        import: "{ createErrorClass }",
        limit: "0.26 kB",
        brotli: true,
    },
    {
        name: "invariant",
        path: "dist/index.js",
        import: "{ invariant }",
        limit: "0.04 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.86 kB", brotli: true },
];

export default sizeLimitConfig;
