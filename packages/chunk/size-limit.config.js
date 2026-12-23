/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "chunkText",
        path: "dist/index.js",
        import: "{ chunkText }",
        limit: "1.47 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "11.84 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
