/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "createZip",
        path: "dist/index.js",
        import: "{ createZip }",
        limit: "1.26 kB",
        brotli: true,
    },
    {
        name: "readZip",
        path: "dist/index.js",
        import: "{ readZip }",
        limit: "2.18 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.99 kB", brotli: true },
];

export default sizeLimitConfig;
