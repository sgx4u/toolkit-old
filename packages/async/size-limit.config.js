/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "retry",
        path: "dist/index.js",
        import: "{ retry }",
        limit: "0.65 kB",
        brotli: true,
    },
    {
        name: "createLimiter",
        path: "dist/index.js",
        import: "{ createLimiter }",
        limit: "0.52 kB",
        brotli: true,
    },
    {
        name: "createQueue",
        path: "dist/index.js",
        import: "{ createQueue }",
        limit: "0.62 kB",
        brotli: true,
    },
    {
        name: "mapAsyncIterable",
        path: "dist/index.js",
        import: "{ mapAsyncIterable }",
        limit: "0.53 kB",
        brotli: true,
    },
    {
        name: "createBatcher",
        path: "dist/index.js",
        import: "{ createBatcher }",
        limit: "0.49 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "3.93 kB", brotli: true },
];

export default sizeLimitConfig;
