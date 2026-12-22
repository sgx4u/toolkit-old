/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "escapeHtml",
        path: "dist/index.js",
        import: "{ escapeHtml }",
        limit: "0.53 kB",
        brotli: true,
    },
    {
        name: "unescapeHtmlEntities",
        path: "dist/index.js",
        import: "{ unescapeHtmlEntities }",
        limit: "12.02 kB",
        brotli: true,
    },
    {
        name: "sanitizeHtml",
        path: "dist/index.js",
        import: "{ sanitizeHtml }",
        limit: "14.2 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "14.87 kB", brotli: true },
];

export default sizeLimitConfig;
