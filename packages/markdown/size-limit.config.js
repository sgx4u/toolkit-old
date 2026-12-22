/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "escapeMarkdown",
        path: "dist/index.js",
        import: "{ escapeMarkdown }",
        limit: "0.31 kB",
        brotli: true,
    },
    {
        name: "stripMarkdown",
        path: "dist/index.js",
        import: "{ stripMarkdown }",
        limit: "2.4 kB",
        brotli: true,
    },
    {
        name: "extractHeadings",
        path: "dist/index.js",
        import: "{ extractHeadings }",
        limit: "14.62 kB",
        brotli: true,
    },
    {
        name: "formatMarkdownTable",
        path: "dist/index.js",
        import: "{ formatMarkdownTable }",
        limit: "1.61 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "20.28 kB", brotli: true },
];

export default sizeLimitConfig;
