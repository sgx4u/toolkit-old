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
        limit: "12.07 kB",
        brotli: true,
    },
    {
        name: "sanitizeHtml",
        path: "dist/index.js",
        import: "{ sanitizeHtml }",
        limit: "14.3 kB",
        brotli: true,
    },
    {
        name: "stringifyHtml",
        path: "dist/index.js",
        import: "{ stringifyHtml }",
        limit: "0.93 kB",
        brotli: true,
    },
    {
        name: "findHtmlElements",
        path: "dist/index.js",
        import: "{ findHtmlElements }",
        limit: "1.31 kB",
        brotli: true,
    },
    {
        name: "linkifyText",
        path: "dist/index.js",
        import: "{ linkifyText }",
        limit: "4.06 kB",
        brotli: true,
    },
    {
        name: "truncateHtml",
        path: "dist/index.js",
        import: "{ truncateHtml }",
        limit: "14.52 kB",
        brotli: true,
    },
    {
        name: "extractHtmlMetadata",
        path: "dist/index.js",
        import: "{ extractHtmlMetadata }",
        limit: "14.21 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "20.24 kB", brotli: true },
];

export default sizeLimitConfig;
