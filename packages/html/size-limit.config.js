/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "escapeHtml",
        path: "dist/index.js",
        import: "{ escapeHtml }",
        limit: "0.1 kB",
        brotli: true,
    },
    {
        name: "unescapeHtmlEntities",
        path: "dist/index.js",
        import: "{ unescapeHtmlEntities }",
        limit: "11.61 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "12.24 kB", brotli: true },
];

export default sizeLimitConfig;
