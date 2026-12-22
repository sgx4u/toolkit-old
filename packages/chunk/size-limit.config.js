/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "chunkText",
        path: "dist/index.js",
        import: "{ chunkText }",
        limit: "1.32 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "11.51 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
