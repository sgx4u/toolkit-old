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
        limit: "1.61 kB",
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
        limit: "2.44 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "9.83 kB", brotli: true },
];

export default sizeLimitConfig;
