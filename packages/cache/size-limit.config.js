/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "createCache",
        path: "dist/index.js",
        import: "{ createCache }",
        limit: "1.01 kB",
        brotli: true,
    },
    {
        name: "memoizeAsync",
        path: "dist/index.js",
        import: "{ memoizeAsync }",
        limit: "1.24 kB",
        brotli: true,
    },
    {
        name: "shareInFlight",
        path: "dist/index.js",
        import: "{ shareInFlight }",
        limit: "0.25 kB",
        brotli: true,
    },
    {
        name: "createExpiringValue",
        path: "dist/index.js",
        import: "{ createExpiringValue }",
        limit: "0.6 kB",
        brotli: true,
    },
    {
        name: "createStaleWhileRevalidateCache",
        path: "dist/index.js",
        import: "{ createStaleWhileRevalidateCache }",
        limit: "1.38 kB",
        brotli: true,
    },
    {
        name: "createStorageCache",
        path: "dist/index.js",
        import: "{ createStorageCache }",
        limit: "0.73 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "2.28 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
