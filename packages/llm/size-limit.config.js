/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "toTool",
        path: "dist/index.js",
        import: "{ toTool }",
        limit: "6.49 kB",
        brotli: true,
    },
    {
        name: "toToolSchema",
        path: "dist/index.js",
        import: "{ toToolSchema }",
        limit: "6.19 kB",
        brotli: true,
    },
    {
        name: "getGeminiRetryDelay",
        path: "dist/index.js",
        import: "{ getGeminiRetryDelay }",
        limit: "0.5 kB",
        brotli: true,
    },
    {
        name: "parseLlmError",
        path: "dist/index.js",
        import: "{ parseLlmError }",
        limit: "1.61 kB",
        brotli: true,
    },
    {
        name: "readLlmResponse",
        path: "dist/index.js",
        import: "{ readLlmResponse }",
        limit: "1.86 kB",
        brotli: true,
    },
    {
        name: "restoreToolArguments",
        path: "dist/index.js",
        import: "{ restoreToolArguments }",
        limit: "2.03 kB",
        brotli: true,
    },
    {
        name: "readLlmStream",
        path: "dist/index.js",
        import: "{ readLlmStream }",
        limit: "6.54 kB",
        brotli: true,
    },
    {
        name: "collectLlmStream",
        path: "dist/index.js",
        import: "{ collectLlmStream }",
        limit: "6.68 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "15.72 kB", brotli: true },
];

export default sizeLimitConfig;
