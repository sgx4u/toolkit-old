/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "chunk",
        path: "dist/index.js",
        import: "{ chunk }",
        limit: "0.19 kB",
        brotli: true,
    },
    {
        name: "sortBy",
        path: "dist/index.js",
        import: "{ sortBy }",
        limit: "0.52 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "14.26 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
