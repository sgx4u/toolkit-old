/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "buildTree",
        path: "dist/index.js",
        import: "{ buildTree }",
        limit: "0.41 kB",
        brotli: true,
    },
    {
        name: "findTreePath",
        path: "dist/index.js",
        import: "{ findTreePath }",
        limit: "0.25 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "0.97 kB", brotli: true },
];

export default sizeLimitConfig;
