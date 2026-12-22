/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseLlmJson",
        path: "dist/index.js",
        import: "{ parseLlmJson }",
        limit: "2.19 kB",
        brotli: true,
    },
    {
        name: "createJsonStream",
        path: "dist/index.js",
        import: "{ createJsonStream }",
        limit: "1.77 kB",
        brotli: true,
    },
    {
        name: "applyJsonPatch",
        path: "dist/index.js",
        import: "{ applyJsonPatch }",
        limit: "0.83 kB",
        brotli: true,
    },
    {
        name: "queryJson",
        path: "dist/index.js",
        import: "{ queryJson }",
        limit: "2.51 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "10.05 kB", brotli: true },
];

export default sizeLimitConfig;
