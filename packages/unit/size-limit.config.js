/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "convertUnit",
        path: "dist/index.js",
        import: "{ convertUnit }",
        limit: "1.53 kB",
        brotli: true,
    },
    {
        name: "splitUnit",
        path: "dist/index.js",
        import: "{ splitUnit }",
        limit: "1.96 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2 kB", brotli: true },
];

export default sizeLimitConfig;
