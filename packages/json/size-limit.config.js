/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseLlmJson",
        path: "dist/index.js",
        import: "{ parseLlmJson }",
        limit: "1.99 kB",
        brotli: true,
    },
    {
        name: "createJsonStream",
        path: "dist/index.js",
        import: "{ createJsonStream }",
        limit: "1.47 kB",
        brotli: true,
    },
    {
        name: "applyJsonPatch",
        path: "dist/index.js",
        import: "{ applyJsonPatch }",
        limit: "0.81 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "4.36 kB", brotli: true },
];

export default sizeLimitConfig;
