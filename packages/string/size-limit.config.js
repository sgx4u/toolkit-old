/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "stripBom",
        path: "dist/index.js",
        import: "{ stripBom }",
        limit: "0.06 kB",
        brotli: true,
    },
    {
        name: "capitalize",
        path: "dist/index.js",
        import: "{ capitalize }",
        limit: "0.5 kB",
        brotli: true,
    },
    {
        name: "truncate",
        path: "dist/index.js",
        import: "{ truncate }",
        limit: "0.77 kB",
        brotli: true,
    },
    {
        name: "slugify",
        path: "dist/index.js",
        import: "{ slugify }",
        limit: "0.92 kB",
        brotli: true,
    },
    {
        name: "extractEmails",
        path: "dist/index.js",
        import: "{ extractEmails }",
        limit: "1.05 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "19.31 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
