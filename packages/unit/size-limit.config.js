/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "convertUnit",
        path: "dist/index.js",
        import: "{ convertUnit }",
        limit: "1.62 kB",
        brotli: true,
    },
    {
        name: "splitUnit",
        path: "dist/index.js",
        import: "{ splitUnit }",
        limit: "2.11 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.14 kB", brotli: true },
];

export default sizeLimitConfig;
