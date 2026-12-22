/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "toTool",
        path: "dist/index.js",
        import: "{ toTool }",
        limit: "3.91 kB",
        brotli: true,
    },
    {
        name: "toToolSchema",
        path: "dist/index.js",
        import: "{ toToolSchema }",
        limit: "3.72 kB",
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
        limit: "1.56 kB",
        brotli: true,
    },
    {
        name: "readLlmResponse",
        path: "dist/index.js",
        import: "{ readLlmResponse }",
        limit: "1.43 kB",
        brotli: true,
    },
    {
        name: "restoreToolArguments",
        path: "dist/index.js",
        import: "{ restoreToolArguments }",
        limit: "1.03 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "7.38 kB", brotli: true },
];

export default sizeLimitConfig;
