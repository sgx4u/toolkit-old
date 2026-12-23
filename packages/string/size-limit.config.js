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
        limit: "0.84 kB",
        brotli: true,
    },
    {
        name: "slugify",
        path: "dist/index.js",
        import: "{ slugify }",
        limit: "0.96 kB",
        brotli: true,
    },
    {
        name: "extractEmails",
        path: "dist/index.js",
        import: "{ extractEmails }",
        limit: "3.76 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "23.97 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
