/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseLlmJson",
        path: "dist/index.js",
        import: "{ parseLlmJson }",
        limit: "2.57 kB",
        brotli: true,
    },
    {
        name: "createJsonStream",
        path: "dist/index.js",
        import: "{ createJsonStream }",
        limit: "2 kB",
        brotli: true,
    },
    {
        name: "applyJsonPatch",
        path: "dist/index.js",
        import: "{ applyJsonPatch }",
        limit: "0.98 kB",
        brotli: true,
    },
    {
        name: "queryJson",
        path: "dist/index.js",
        import: "{ queryJson }",
        limit: "2.59 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "10.69 kB", brotli: true },
];

export default sizeLimitConfig;
