/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "createUuidV7",
        path: "dist/index.js",
        import: "{ createUuidV7 }",
        limit: "0.86 kB",
        brotli: true,
    },
    {
        name: "createNanoId",
        path: "dist/index.js",
        import: "{ createNanoId }",
        limit: "0.85 kB",
        brotli: true,
    },
    {
        name: "createUlid",
        path: "dist/index.js",
        import: "{ createUlid }",
        limit: "0.81 kB",
        brotli: true,
    },
    {
        name: "encodeNumericId",
        path: "dist/index.js",
        import: "{ encodeNumericId }",
        limit: "0.95 kB",
        brotli: true,
    },
    {
        name: "createReadableCode",
        path: "dist/index.js",
        import: "{ createReadableCode }",
        limit: "0.94 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "4.69 kB", brotli: true },
];

export default sizeLimitConfig;
