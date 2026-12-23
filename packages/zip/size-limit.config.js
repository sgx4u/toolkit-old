/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "createZip",
        path: "dist/index.js",
        import: "{ createZip }",
        limit: "1.15 kB",
        brotli: true,
    },
    {
        name: "readZip",
        path: "dist/index.js",
        import: "{ readZip }",
        limit: "1.97 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.75 kB", brotli: true },
];

export default sizeLimitConfig;
