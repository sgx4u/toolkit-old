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
    {
        name: "createQueue",
        path: "dist/index.js",
        import: "{ createQueue }",
        limit: "0.52 kB",
        brotli: true,
    },
    {
        name: "mapAsyncIterable",
        path: "dist/index.js",
        import: "{ mapAsyncIterable }",
        limit: "0.35 kB",
        brotli: true,
    },
    {
        name: "createBatcher",
        path: "dist/index.js",
        import: "{ createBatcher }",
        limit: "0.42 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "3.5 kB", brotli: true },
];

export default sizeLimitConfig;
