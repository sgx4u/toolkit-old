/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "memoize",
        path: "dist/index.js",
        import: "{ memoize }",
        limit: "0.36 kB",
        brotli: true,
    },
    {
        name: "debounce",
        path: "dist/index.js",
        import: "{ debounce }",
        limit: "0.48 kB",
        brotli: true,
    },
    {
        name: "throttle",
        path: "dist/index.js",
        import: "{ throttle }",
        limit: "0.38 kB",
        brotli: true,
    },
    {
        name: "debounceAsync",
        path: "dist/index.js",
        import: "{ debounceAsync }",
        limit: "0.62 kB",
        brotli: true,
    },
    {
        name: "debounceByKey",
        path: "dist/index.js",
        import: "{ debounceByKey }",
        limit: "0.68 kB",
        brotli: true,
    },
    {
        name: "collectCalls",
        path: "dist/index.js",
        import: "{ collectCalls }",
        limit: "0.36 kB",
        brotli: true,
    },
    {
        name: "pipe",
        path: "dist/index.js",
        import: "{ pipe }",
        limit: "0.07 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "1.85 kB", brotli: true },
];

export default sizeLimitConfig;
