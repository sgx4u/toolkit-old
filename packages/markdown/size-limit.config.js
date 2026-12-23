/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "escapeMarkdown",
        path: "dist/index.js",
        import: "{ escapeMarkdown }",
        limit: "0.49 kB",
        brotli: true,
    },
    {
        name: "stripMarkdown",
        path: "dist/index.js",
        import: "{ stripMarkdown }",
        limit: "2.55 kB",
        brotli: true,
    },
    {
        name: "extractHeadings",
        path: "dist/index.js",
        import: "{ extractHeadings }",
        limit: "15.17 kB",
        brotli: true,
    },
    {
        name: "formatMarkdownTable",
        path: "dist/index.js",
        import: "{ formatMarkdownTable }",
        limit: "1.8 kB",
        brotli: true,
    },
    {
        name: "htmlToMarkdown",
        path: "dist/index.js",
        import: "{ htmlToMarkdown }",
        limit: "15.87 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "24.29 kB", brotli: true },
];

export default sizeLimitConfig;
