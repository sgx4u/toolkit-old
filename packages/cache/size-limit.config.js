/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "createCache",
        path: "dist/index.js",
        import: "{ createCache }",
        limit: "0.98 kB",
        brotli: true,
    },
    {
        name: "memoizeAsync",
        path: "dist/index.js",
        import: "{ memoizeAsync }",
        limit: "1.21 kB",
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
        limit: "0.59 kB",
        brotli: true,
    },
    {
        name: "createStaleWhileRevalidateCache",
        path: "dist/index.js",
        import: "{ createStaleWhileRevalidateCache }",
        limit: "1.36 kB",
        brotli: true,
    },
    {
        name: "createStorageCache",
        path: "dist/index.js",
        import: "{ createStorageCache }",
        limit: "0.54 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "2.1 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
