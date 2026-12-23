/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "findNearestVectors",
        path: "dist/index.js",
        import: "{ findNearestVectors }",
        limit: "1 kB",
        brotli: true,
    },
    {
        name: "createVectorIndex",
        path: "dist/index.js",
        import: "{ createVectorIndex }",
        limit: "1.74 kB",
        brotli: true,
    },
    {
        name: "embedInBatches",
        path: "dist/index.js",
        import: "{ embedInBatches }",
        limit: "1.64 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "5.68 kB", brotli: true },
];

export default sizeLimitConfig;
