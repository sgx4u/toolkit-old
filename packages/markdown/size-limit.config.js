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
        limit: "5.86 kB",
        brotli: true,
    },
    {
        name: "extractHeadings",
        path: "dist/index.js",
        import: "{ extractHeadings }",
        limit: "17.67 kB",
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
        limit: "17.92 kB",
        brotli: true,
    },
    {
        name: "closePartialMarkdown",
        path: "dist/index.js",
        import: "{ closePartialMarkdown }",
        limit: "2.51 kB",
        brotli: true,
    },
    {
        name: "extractMarkdownTables",
        path: "dist/index.js",
        import: "{ extractMarkdownTables }",
        limit: "3.95 kB",
        brotli: true,
    },
    {
        name: "replaceMarkdownLinks",
        path: "dist/index.js",
        import: "{ replaceMarkdownLinks }",
        limit: "18.78 kB",
        brotli: true,
    },
    {
        name: "splitMarkdownSections",
        path: "dist/index.js",
        import: "{ splitMarkdownSections }",
        limit: "17.82 kB",
        brotli: true,
    },
    {
        name: "formatCodeBlock",
        path: "dist/index.js",
        import: "{ formatCodeBlock }",
        limit: "0.33 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "29.64 kB", brotli: true },
];

export default sizeLimitConfig;
