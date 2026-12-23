/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "findNearestVectors",
        path: "dist/index.js",
        import: "{ findNearestVectors }",
        limit: "0.98 kB",
        brotli: true,
    },
    {
        name: "createVectorIndex",
        path: "dist/index.js",
        import: "{ createVectorIndex }",
        limit: "1.73 kB",
        brotli: true,
    },
    {
        name: "embedInBatches",
        path: "dist/index.js",
        import: "{ embedInBatches }",
        limit: "1.41 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "5.34 kB", brotli: true },
];

export default sizeLimitConfig;
